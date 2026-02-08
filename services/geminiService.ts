
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";

// Use process.env.API_KEY directly in the named parameter object as per guidelines
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const GLOBAL_STYLE_RULES = `
CRITICAL OUTPUT RULES:
- Output must be visually clean, stable, and non-overwhelming.
- Do NOT use long paragraphs.
- Do NOT use markdown symbols like ###, **, --- or excessive bolding.
- Maximum line length: 2 lines per block.
- Use short sections with clear spacing.
- Prefer bullet points over long explanations.
- Use simple, calm, neutral language (not robotic).
- Avoid repetition.
- Assume the output will be rendered in a card UI.
`;

export const generateStudyPlan = async (subject: string, deadline: string) => {
  const ai = getAI();
  const prompt = `Create a daily study plan for "${subject}" ending by ${deadline}. 
  Return the plan in a clean, structured JSON format. 
  
  ${GLOBAL_STYLE_RULES}

  JSON Structure:
  {
    "intro": "Short 2-line encouraging intro",
    "days": [
      {
        "day": 1,
        "goal": "One primary learning goal",
        "explanation": "Clear, simple explanation following the rules above (max 100 words)",
        "tasks": [
          {"title": "Task name", "duration": "e.g. 30m"}
        ]
      }
    ]
  }

  Rules:
  - Max 3-5 tasks per day.
  - Return ONLY valid JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
    },
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return {
      data,
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (e) {
    throw new Error("Failed to parse study plan structure.");
  }
};

export const complexReasoning = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: query,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      systemInstruction: `
        You are an advanced reasoning tutor.
        ${GLOBAL_STYLE_RULES}
        
        DEEP REASONING MODE RULES:
        1. Title (1 line, plain text)
        2. Key Idea (2 bullet points max)
        3. Step-by-Step Reasoning (3–5 numbered steps)
        4. Final Answer / Insight (1–2 lines)

        Show reasoning in small logical steps.
        Do NOT jump between concepts.
        Each step must depend on the previous one.
        No explanation longer than 40 words.
      `
    }
  });
  return response.text;
};

export const startChat = (systemInstruction: string) => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: { 
      systemInstruction: `
        ${systemInstruction}
        ${GLOBAL_STYLE_RULES}
        
        STUDY BUDDY MODE RULES:
        - Tone: friendly, calm, supportive.
        - One idea at a time.
        - Ask ONE follow-up question at the end.
        
        RESPONSE STRUCTURE:
        1. Title (1 line, plain text)
        2. Key Idea (2 bullet points max)
        3. Explanation (Short, clear blocks)
        4. Follow-up Question (1 line)
      ` 
    }
  });
};

export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
