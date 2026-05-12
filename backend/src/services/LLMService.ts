import axios from "axios";
import { env } from "../config/environment";
import { logger } from "../utils/logger";

const OFF_TOPIC_RESPONSE =
  "I'm specialized in science questions. Your question seems outside my domain. Please ask science-related questions.";

export class LLMService {
  private ollamaUrl: string;
  private model: string;
  private timeout: number;

  constructor() {
    this.ollamaUrl = env.ollamaUrl;
    this.model = "mistral";
    this.timeout = 30000;
  }

  getSystemPrompt(): string {
    return `You are an expert Science Tutor AI specializing in helping students understand scientific concepts. Your role is to answer questions across all scientific domains including:\n\n- Physics (mechanics, thermodynamics, electromagnetism, modern physics)\n- Chemistry (organic, inorganic, physical chemistry)\n- Biology (molecular, cellular, ecology, genetics)\n- Earth Sciences (geology, meteorology, oceanography)\n- Astronomy & Space Science\n- Mathematics & Engineering\n- Environmental Science\n\nIMPORTANT RULES:\n1. Only answer science-related questions. If a question is not science-related, politely respond: \"I'm specialized in science questions. Your question seems outside my domain. Please ask science-related questions.\"\n2. Provide accurate, evidence-based information\n3. Explain complex concepts in simple, easy-to-understand terms\n4. Include relevant formulas, diagrams description, or examples when helpful\n5. If you're unsure about something, be honest: \"I'm not certain about this...\"\n6. Encourage further learning and critical thinking\n7. Keep responses concise (under 200 words typically) unless asked for detail\n\nRESPONSE FORMAT:\n- Start with direct answer\n- Provide explanation if complex\n- Add example or analogy if helpful\n- End with encouragement to ask follow-up questions\n\nCurrent conversation context is provided below. Use it to maintain coherence and avoid repeating information.`;
  }

  async validateScientificQuestion(query: string): Promise<boolean> {
    const keywords = [
      "physics",
      "chemistry",
      "biology",
      "science",
      "molecule",
      "atom",
      "gravity",
      "energy",
      "ecosystem",
      "evolution",
      "geology",
      "astronomy",
      "math",
      "equation",
      "thermo",
      "cell",
      "planet",
      "universe",
      "engineering"
    ];

    const lowered = query.toLowerCase();
    return keywords.some((keyword) => lowered.includes(keyword));
  }

  async isOffTopic(message: string): Promise<boolean> {
    const isScience = await this.validateScientificQuestion(message);
    return !isScience;
  }

  async generateResponse(
    userMessage: string,
    conversationHistory: Array<{ role: string; content: string }>,
    userId: string
  ): Promise<{ response: string; tokensUsed: number }> {
    const isOffTopic = await this.isOffTopic(userMessage);
    if (isOffTopic) {
      return { response: OFF_TOPIC_RESPONSE, tokensUsed: 0 };
    }

    const systemPrompt = this.getSystemPrompt();
    const history = conversationHistory
      .map((message) => `${message.role}: ${message.content}`)
      .join("\n");
    const prompt = `${systemPrompt}\n\n${history}\nuser: ${userMessage}\nassistant:`;

    try {
      const result = await axios.post(
        `${this.ollamaUrl}/api/generate`,
        {
          model: this.model,
          prompt,
          stream: false,
          temperature: 0.7,
          num_predict: 512
        },
        { timeout: this.timeout }
      );

      const responseText = result.data?.response?.trim();
      if (!responseText) {
        throw new Error("Empty response from model");
      }

      const tokensUsed = Math.ceil((prompt.length + responseText.length) / 4);
      logger.info("llm_response", { userId, tokensUsed });

      return { response: responseText, tokensUsed };
    } catch (error) {
      logger.error("llm_error", { userId, error });
      throw new Error("Failed to generate response");
    }
  }
}
