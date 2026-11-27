import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GOOGLE_AI_API_KEY;

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;
const model = genAI ? genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }) : null;

export class AIChatSession {
  constructor() {
    this.chat = model ? model.startChat({ history: [] }) : null;
  }

  async sendMessage(message) {
    if (!this.chat) {
      throw new Error('Google AI API key is not configured. Set VITE_GOOGLE_AI_API_KEY.');
    }
    const result = await this.chat.sendMessage(message);
    return result.response.text();
  }
}
