
import type { Chat } from "../types/chat";

const STORAGE_KEY = "ai-chatbot-conversations";

// Get all saved chats
export const getChats = (): Chat[] => {
  try {
    const storedChats = localStorage.getItem(STORAGE_KEY);

    if (!storedChats) {
      return [];
    }

    const parsedChats: unknown = JSON.parse(storedChats);

    if (!Array.isArray(parsedChats)) {
      return [];
    }

    return parsedChats as Chat[];
  } catch (error) {
    console.error("Error loading chats:", error);
    return [];
  }
};

// Save all chats
export const saveChats = (chats: Chat[]): void => {
  try {
    localStorage.setItem(
      "ai-chatbot-conversations",
      JSON.stringify(chats)
    );

    console.log("Chats saved:", chats);
  } catch (error) {
    console.error("Error saving chats:", error);
  }
};


// Delete all chats
export const clearChats = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
