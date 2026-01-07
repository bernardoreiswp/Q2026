
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Always use the direct process.env.API_KEY for initialization without fallback.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestionFromText = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Gere uma questão de concurso público baseada no seguinte texto:\n\n${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concurso: { type: Type.STRING },
            materia: { type: Type.STRING },
            enunciado: { type: Type.STRING },
            type: { type: Type.STRING, description: "mc para multipla escolha ou tf para certo/errado" },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            correctIndex: { type: Type.NUMBER },
            comentario: { type: Type.STRING }
          },
          required: ["concurso", "materia", "enunciado", "type", "options", "correctIndex"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};
