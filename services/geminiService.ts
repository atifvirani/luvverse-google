import { GoogleGenAI, Modality, GenerateContentResponse } from '@google/genai';
import { AIMood } from '../types';

const getAI = () => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateLetterContent = async (prompt: string, partnerName: string): Promise<string> => {
    try {
        const ai = getAI();
        const fullPrompt = `As my loving partner ${partnerName}, write a romantic, heartfelt, and poetic love letter based on this topic: "${prompt}". The letter should be deeply personal and emotional.`;
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: fullPrompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error generating letter content:", error);
        return "My love, my heart is full but the ink is not flowing. Please ask me again to write for you.";
    }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
    try {
        const ai = getAI();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Read this with a soft, romantic, and gentle tone: ${text}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Zephyr' },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error) {
        console.error("Error generating speech:", error);
        return null;
    }
};
