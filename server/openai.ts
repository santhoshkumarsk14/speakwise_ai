import OpenAI from "openai";
import fs from "fs";
import path from "path";

// Safe OpenAI initialization - only create if key is available
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function transcribeAudio(audioFilePath: string): Promise<{ text: string; duration: number }> {
  if (!openai) {
    throw new Error('OpenAI is not configured');
  }

  const audioReadStream = fs.createReadStream(audioFilePath);

  const transcription = await openai.audio.transcriptions.create({
    file: audioReadStream,
    model: "whisper-1",
  });

  return {
    text: transcription.text,
    duration: transcription.duration || 0,
  };
}

export async function correctGrammar(text: string): Promise<{
  correctedText: string;
  professionalText: string;
  grammarIssues: Array<{
    type: string;
    original: string;
    suggestion: string;
    explanation: string;
  }>;
  vocabularySuggestions: Array<{
    original: string;
    suggestion: string;
    context: string;
  }>;
}> {
  if (!openai) {
    throw new Error('OpenAI is not configured');
  }

  try {
    const prompt = `You are an English communication coach. Analyze the following speech:

"${text}"

Provide:
1. Corrected version (fix all grammar and sentence structure issues)
2. Professional version (more formal and polished phrasing)
3. List of specific grammar issues found
4. Vocabulary suggestions for more professional alternatives

Respond with valid JSON in this exact format:
{
  "correctedText": "corrected sentence",
  "professionalText": "professional version",
  "grammarIssues": [
    {
      "type": "verb tense",
      "original": "I am not go",
      "suggestion": "I didn't go",
      "explanation": "Use past tense for completed actions"
    }
  ],
  "vocabularySuggestions": [
    {
      "original": "talk about",
      "suggestion": "discuss",
      "context": "More professional in business settings"
    }
  ]
}`;

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert English communication coach. Always respond with valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      correctedText: result.correctedText || text,
      professionalText: result.professionalText || text,
      grammarIssues: result.grammarIssues || [],
      vocabularySuggestions: result.vocabularySuggestions || [],
    };
  } catch (error) {
    console.error("Error correcting grammar:", error);
    throw new Error("Failed to correct grammar: " + (error as Error).message);
  }
}
