
import { GoogleGenAI, Modality } from "@google/genai";
import { AnalysisResult, ReadingType, BaziInput, Language } from "../types";
import { getConfig } from "./configService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

const cleanJson = (text: string): string => {
  // Remove markdown code blocks if present
  let clean = text.replace(/```json\n?|\n?```/g, '').trim();
  // Sometimes the model might output text before the JSON
  const firstBrace = clean.indexOf('{');
  const lastBrace = clean.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    clean = clean.substring(firstBrace, lastBrace + 1);
  }
  return clean;
};

export const performReading = async (
  type: ReadingType,
  language: Language,
  imageFile?: File | null,
  baziData?: BaziInput,
  userContext?: string
): Promise<AnalysisResult> => {
  try {
    // 1. Load Configuration (Prompts & Products)
    // Always load the latest config from storage to ensure "Immediate Effect" after admin changes
    const config = getConfig(language);
    let userContent: any[] = [];
    
    // 2. Prepare Product Inventory String
    let productInventoryPrompt = "";
    if (config.products && config.products.length > 0) {
        const productListStr = config.products.map(p => 
            `- NAME: ${p.name} | TYPE: ${p.type} | PRICE: ${p.price} | DESC: ${p.description}`
        ).join("\n");

        if (language === 'ja') {
            productInventoryPrompt = `\n\n重要：推奨アイテム（lucky_item）は、以下の在庫リストから、命式に最も適したものを選んでください。リストにないものは推奨しないでください。\n【在庫リスト】:\n${productListStr}`;
        } else {
            productInventoryPrompt = `\n\n重要：推荐的开运法物（lucky_item）必须严格从以下【库存列表】中选取最适合命局的一项。绝不要推荐列表以外的物品。\n【库存列表】:\n${productListStr}`;
        }
    }

    // 3. Construct System Prompt with Inventory Injection
    const finalSystemPrompt = config.prompts.system + productInventoryPrompt;

    // 4. Construct User Prompt
    let additionalContext = "";
    if (userContext && userContext.trim()) {
        const ctxLabel = language === 'ja' ? "ユーザーの悩み/背景ストーリー" : "用户背景/困惑";
        additionalContext = `\n\n### ${ctxLabel}\n"${userContext}"\n`;
    }

    if (type === ReadingType.BAZI && baziData) {
      const isMale = baziData.gender === 'male';
      const genderStr = isMale ? (language === 'ja' ? '男性' : '男性 (乾造)') : (language === 'ja' ? '女性' : '女性 (坤造)');
      
      // Construct the data header
      const dataHeader = language === 'ja'
        ? `【分析対象】\n性別：${genderStr}\n生年月日：${baziData.birthDate}\n出生時間：${baziData.birthTime}\n\n【分析指示】\n`
        : `【分析对象】\n性别：${genderStr}\n出生日期：${baziData.birthDate}\n出生时间：${baziData.birthTime}\n\n【分析指令】\n`;

      // CRITICAL: Use the config prompt instead of hardcoded logic so Admin Panel changes take effect.
      const promptText = dataHeader + config.prompts.bazi + additionalContext;
      
      userContent = [{ text: promptText }];

    } else if (imageFile) {
      const base64Data = await fileToBase64(imageFile);
      
      // Map reading type to config key
      let customPrompt = "";
      switch(type) {
          case ReadingType.FACE: customPrompt = config.prompts.face; break;
          case ReadingType.PALM: customPrompt = config.prompts.palm; break;
          case ReadingType.FENG_SHUI: customPrompt = config.prompts.feng_shui; break;
      }

      const promptText = customPrompt + additionalContext;
      
      userContent = [
        { inlineData: { mimeType: imageFile.type, data: base64Data } },
        { text: promptText }
      ];
    } else {
      throw new Error("Missing input data");
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: finalSystemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json",
      },
      contents: {
        parts: userContent
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const cleanText = cleanJson(text);
    const result = JSON.parse(cleanText) as AnalysisResult;
    
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    const errorMsg = language === 'ja' 
      ? "天機が混沌としています。入力内容を確認するか、後ほど再試行してください。"
      : "天机混沌，请检查输入或稍后重试。";
    throw new Error(errorMsg);
  }
};

export const generateSpeech = async (text: string, language: Language): Promise<string> => {
  try {
    const instruction = language === 'ja' 
      ? `落ち着いた、神秘的で、磁性のある日本語の声で朗読してください：${text}`
      : `请用沉稳、神秘且富有磁性的中文语音朗读：${text}`;

    const voiceName = 'Charon'; 

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: instruction }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName }, 
          }
        }
      }
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioData) {
      throw new Error("TTS generation failed");
    }
    return audioData;
  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};
