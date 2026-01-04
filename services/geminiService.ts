import { GoogleGenAI } from "@google/genai";
import { Transaction, ChatMessage } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-3-flash-preview';

/**
 * Analyzes transactions and provides a financial health summary and tips.
 */
export const analyzeFinances = async (transactions: Transaction[]): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please check your environment variables.";
  }

  const transactionData = JSON.stringify(transactions.map(t => ({
    date: t.date,
    amount: t.amount,
    type: t.type,
    category: t.category,
    description: t.description
  })));

  const prompt = `
    Here is a JSON representation of my recent financial transactions as a university student:
    ${transactionData}

    Please analyze this data. 
    1. Identify my top spending categories.
    2. Suggest 3 specific ways I can save money as a student based on these patterns (e.g., student discounts, campus resources, cooking vs eating out).
    3. Give a brief sentiment analysis of my financial health (Healthy, Needs Attention, Critical).
    
    Keep the response concise, friendly, and formatted in Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: "You are an expert financial analyst helping a university student manage their limited budget and avoid debt.",
        temperature: 0.7,
      }
    });
    
    return response.text || "I couldn't generate an analysis at this time.";
  } catch (error) {
    console.error("Error analyzing finances:", error);
    return "Sorry, I encountered an error while analyzing your data. Please try again later.";
  }
};

/**
 * Sends a chat message to the financial advisor.
 */
export const sendChatMessage = async (
  history: ChatMessage[], 
  newMessage: string, 
  contextData: Transaction[]
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing.";
  }

  // Construct a simple context string to inject into the system instruction or prompt
  const contextSummary = JSON.stringify(contextData.slice(0, 50)); // Limit context to recent 50 transactions to save tokens

  const systemInstruction = `
    You are 'Gemini Student Advisor', a helpful personal finance assistant for university students.
    You have access to the user's recent transaction history (JSON format): ${contextSummary}.
    Use this context to answer questions about their spending, budget, or general financial advice.
    Be encouraging, practical, and concise. Focus on student-specific advice like saving on textbooks, food, student discounts, and managing part-time income. Use Markdown for formatting.
  `;

  try {
    // Transform app history to API history format
    // Note: The @google/genai chat history management is usually handled by the Chat object,
    // but here we are stateless for simplicity or can reconstruct it.
    // Let's use a fresh chat instance with history injected for this specific request pattern.
    
    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text || "I didn't get a response.";
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to the financial brain right now.";
  }
};