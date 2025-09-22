import { GoogleGenAI, Modality, GenerateContentResponse, Part, Type } from "@google/genai";
import type { Category } from '../types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

console.log("API_KEY loaded:", API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');

if (!API_KEY) {
    throw new Error("VITE_GEMINI_API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });



const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzeImageForSuggestions = async (
    category: Category,
    imageFile: File,
    fields: string[]
): Promise<Record<string, string>> => {
    if (!category.suggestionPrompt) {
        throw new Error("This category does not support AI suggestions.");
    }
    const imagePart = await fileToGenerativePart(imageFile);
    const prompt = category.suggestionPrompt(fields);

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: [imagePart, { text: prompt }],
        });

        let text = response.text.trim();
        // Clean the response to ensure it's valid JSON
        if (text.startsWith("```json")) {
            text = text.substring(7, text.length - 3).trim();
        } else if (text.startsWith("```")) {
            text = text.substring(3, text.length - 3).trim();
        }

        const suggestions = JSON.parse(text);
        return suggestions;

    } catch (error) {
        console.error("Error analyzing image for suggestions:", error);
        throw new Error("AI 제안을 생성하는 데 실패했습니다. 이미지나 카테고리를 확인해주세요.");
    }
}


export const generateProductImages = async (
  category: Category,
  formData: Record<string, string | File>,
  numImages: number,
  onProgress: (current: number, total: number) => void
): Promise<string[]> => {
  
  const imageFile = formData.productImage as File;
  if (!imageFile) {
    throw new Error("Image file is missing.");
  }
  
  const backgroundRefFile = formData.backgroundReferenceImage as File;
  const modelFile = formData.modelImage as File;
  const clothingFile = formData.clothingImage as File;
  const consistencyFile = formData.consistencyReferenceImage as File;
  const personFile = formData.personImage as File;

  const imagePart = await fileToGenerativePart(imageFile);
  
  // Pass all form data to the template, including files for conditional logic
  const prompt = category.promptTemplate(formData as Record<string, string>);
  console.log("Generated Prompt:", prompt);
  
  const parts: Part[] = [imagePart];
  
  if (backgroundRefFile) {
      const backgroundPart = await fileToGenerativePart(backgroundRefFile);
      parts.push(backgroundPart);
  }
  
  if (modelFile) {
      const modelPart = await fileToGenerativePart(modelFile);
      parts.push(modelPart);
  }

  if (clothingFile) {
      const clothingPart = await fileToGenerativePart(clothingFile);
      parts.push(clothingPart);
  }
  
  if (consistencyFile) {
      const consistencyPart = await fileToGenerativePart(consistencyFile);
      parts.push(consistencyPart);
  }

  if (personFile) {
      const personPart = await fileToGenerativePart(personFile);
      parts.push(personPart);
  }

  parts.push({ text: prompt });

  const generateSingleImage = async (): Promise<string> => {
    try {
      console.log("Sending request with parts:", parts.length);
      console.log("Using model: gemini-2.5-flash-image-preview");
      console.log("Request structure:", {
        model: 'gemini-2.5-flash-image-preview',
        contents: parts.map(p => ({ ...p, inlineData: p.inlineData ? '[BASE64_DATA]' : undefined }))
      });

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: parts,
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
      // Check for safety ratings and provide a more informative error
      const candidate = response.candidates[0];
      if (candidate.finishReason !== 'STOP' && candidate.safetyRatings) {
        const blockedRating = candidate.safetyRatings.find(rating => rating.blocked);
        if (blockedRating) {
          console.warn('Image generation blocked due to safety settings. Category:', blockedRating.category);
          throw new Error(`이미지 생성이 안전 설정에 의해 차단되었습니다. (사유: ${blockedRating.category}) 다른 이미지나 프롬프트를 시도해주세요.`);
        }
      }
      throw new Error("API가 이미지를 반환하지 않았습니다. 모델이 요청을 거부했을 수 있습니다.");
    } catch (error: any) {
      console.error("Detailed API error:", error);
      console.error("Error status:", error.status);
      console.error("Error message:", error.message);

      // Handle specific API errors
      if (error.status === 429) {
        throw new Error("API 사용량 한도를 초과했습니다. 잠시 후 다시 시도하거나 유료 플랜을 고려해주세요.");
      } else if (error.status === 400 && error.message?.includes('expired')) {
        throw new Error("API 키가 만료되었습니다. 새로운 API 키를 생성해주세요.");
      } else if (error.status === 400) {
        throw new Error(`잘못된 요청입니다. 상세 오류: ${error.message || 'Unknown error'}`);
      }
      throw error;
    }
  };

  try {
    let completedCount = 0;
    onProgress(completedCount, numImages);

    // Limit concurrent requests to avoid rate limits (max 2 at a time for free tier)
    const maxConcurrent = 2;
    const results: { status: 'fulfilled' | 'rejected'; value?: string; reason?: any }[] = [];

    for (let i = 0; i < numImages; i += maxConcurrent) {
      const batch = Array.from({ length: Math.min(maxConcurrent, numImages - i) }, (_, index) =>
        generateSingleImage()
          .then(result => {
            completedCount++;
            onProgress(completedCount, numImages);
            return { status: 'fulfilled' as const, value: result };
          })
          .catch(error => {
            completedCount++;
            onProgress(completedCount, numImages);
            return { status: 'rejected' as const, reason: error };
          })
      );

      const batchResults = await Promise.all(batch);
      results.push(...batchResults);

      // Add delay between batches to respect rate limits
      if (i + maxConcurrent < numImages) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    const successfulImages = results
        .filter(result => result.status === 'fulfilled')
        .map(result => (result as { status: 'fulfilled'; value: string }).value);
    
    if (successfulImages.length === 0) {
      results.forEach(result => {
        if (result.status === 'rejected') {
            console.error("A generation promise failed:", result.reason);
        }
      });
      throw new Error("API가 이미지를 하나도 반환하지 않았습니다. 모든 요청이 실패했을 수 있습니다.");
    }
    
    return successfulImages;

  } catch (error) {
    console.error("Error generating images with Gemini API:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("알 수 없는 오류로 이미지 생성에 실패했습니다. 콘솔을 확인해주세요.");
  }
};