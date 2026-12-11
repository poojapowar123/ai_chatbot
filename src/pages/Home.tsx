
import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

import {
  generateAIResponse,
  getGeminiErrorMessage,
} from "../services/gemini";

import type { Chat, Message } from "../types/chat";

import { getChats, saveChats } from "../utils/storage";

const Home = () => {
  // Load saved conversations.
  const [initialData] = useState(() => {
    const savedChats = getChats();

    return {
      chats: savedChats,
      activeChatId: savedChats[0]?.id ?? null,
    };
  });

  const [chats, setChats] = useState<Chat[]>(initialData.chats);

  const [activeChatId, setActiveChatId] = useState<string | null>(
    initialData.activeChatId
  );

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");

  // Find the currently selected conversation.
  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  const messages: Message[] = activeChat?.messages ?? [];

  // Save conversations whenever they change.
  useEffect(() => {
    saveChats(chats);
  }, [chats]);

  // Reusable function to add an AI error message.
  const addErrorMessage = (
    chatId: string,
    error: unknown,
    logMessage: string
  ) => {
    console.error(logMessage, error);


    const errorMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: getGeminiErrorMessage(error),
      createdAt: new Date().toISOString(),
      isError: true,
    };


    setChats((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
            ...chat,
            messages: [...chat.messages, errorMessage],
            updatedAt: errorMessage.createdAt,
          }
          : chat
      )
    );
  };

  // Send a new message.
  const handleSend = async (content: string) => {
    const trimmedContent = content.trim();

    if (!trimmedContent || isLoading) return;

    const now = new Date().toISOString();

    const newMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedContent,
      createdAt: now,
    };

    let chatId: string;
    let conversation: Message[];

    if (!activeChat) {
      const newChat: Chat = {
        id: crypto.randomUUID(),
        title: trimmedContent.slice(0, 35),
        messages: [newMessage],
        updatedAt: now,
      };

      chatId = newChat.id;
      conversation = [newMessage];

      setChats((previous) => [newChat, ...previous]);
      setActiveChatId(chatId);
    } else {
      chatId = activeChat.id;
      conversation = [...activeChat.messages, newMessage];

      setChats((previous) =>
        previous.map((chat) =>
          chat.id === chatId
            ? {
              ...chat,
              messages: conversation,
              updatedAt: now,
            }
            : chat
        )
      );
    }

    setIsLoading(true);
    setStreamingText("");

    try {
      const aiContent = await generateAIResponse(
        conversation,
        (updatedText) => {
          setStreamingText(updatedText);
        }
      );

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: aiContent,
        createdAt: new Date().toISOString(),
      };

      setChats((previous) =>
        previous.map((chat) =>
          chat.id === chatId
            ? {
              ...chat,
              messages: [...chat.messages, aiMessage],
              updatedAt: aiMessage.createdAt,
            }
            : chat
        )
      );
    } catch (error) {
      addErrorMessage(
        chatId,
        error,
        "Gemini API error:"
      );
    } finally {
      setIsLoading(false);
      setStreamingText("");
    }
  };

  // Regenerate the latest AI response.
  const handleRegenerate = async () => {
    if (!activeChat || isLoading) return;

    const currentMessages = activeChat.messages;

    // Find the latest user message.
    const lastUserIndex = currentMessages
      .map((message) => message.role)
      .lastIndexOf("user");

    if (lastUserIndex === -1) return;

    // Keep messages up to the latest user message.
    const conversation = currentMessages.slice(
      0,
      lastUserIndex + 1
    );

    const chatId = activeChat.id;

    // Remove the previous AI response.
    setChats((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
            ...chat,
            messages: conversation,
            updatedAt: new Date().toISOString(),
          }
          : chat
      )
    );

    setIsLoading(true);
    setStreamingText("");

    try {
      const aiContent = await generateAIResponse(
        conversation,
        (updatedText) => {
          setStreamingText(updatedText);
        }
      );

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: aiContent,
        createdAt: new Date().toISOString(),
      };

      setChats((previous) =>
        previous.map((chat) =>
          chat.id === chatId
            ? {
              ...chat,
              messages: [...conversation, aiMessage],
              updatedAt: aiMessage.createdAt,
            }
            : chat
        )
      );
    } catch (error) {
      addErrorMessage(
        chatId,
        error,
        "Regenerate error:"
      );
    } finally {
      setIsLoading(false);
      setStreamingText("");
    }
  };

  // Start a new conversation.
  const handleNewChat = () => {
    if (isLoading) return;

    setActiveChatId(null);
    setIsSidebarOpen(false);
  };

  // Select an existing conversation.
  const handleSelectChat = (chatId: string) => {
    if (isLoading) return;

    setActiveChatId(chatId);
    setIsSidebarOpen(false);
  };

  // Delete a conversation.
  const handleDeleteChat = (chatId: string) => {
    if (isLoading) return;

    const remainingChats = chats.filter(
      (chat) => chat.id !== chatId
    );

    setChats(remainingChats);

    if (activeChatId === chatId) {
      setActiveChatId(remainingChats[0]?.id ?? null);
    }
  };

  // Clear the current conversation.
  const handleClearChat = () => {
    if (!activeChat || isLoading) return;

    setChats((previous) =>
      previous.map((chat) =>
        chat.id === activeChat.id
          ? {
            ...chat,
            title: "New Chat",
            messages: [],
            updatedAt: new Date().toISOString(),
          }
          : chat
      )
    );
  };


  return (
    <div className="app-layout">
      <Sidebar
        isOpen={isSidebarOpen}
        chats={chats}
        activeChatId={activeChatId}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
      />

      <ChatWindow
        messages={messages}
        onSend={handleSend}
        onMenuClick={() => setIsSidebarOpen(true)}
        isLoading={isLoading}
        streamingText={streamingText}
        onRegenerate={handleRegenerate}
        onRetry={handleRegenerate}
        onClearChat={handleClearChat}
      />
    </div>
  );

};

export default Home;
