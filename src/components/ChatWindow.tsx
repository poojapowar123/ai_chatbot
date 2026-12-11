
import { useEffect, useRef } from "react";

import {
  Menu,
  Sparkles,
  Zap,
  Lightbulb,
  Trash2,
} from "lucide-react";

import type { Message } from "../types/chat";

import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

interface ChatWindowProps {
  messages: Message[];
  onSend: (content: string) => void;
  onMenuClick: () => void;
  isLoading?: boolean;
  streamingText?: string;
  onRegenerate: () => void;
  onRetry: () => void;
  onClearChat: () => void;
}

const suggestions = [
  {
    icon: <Lightbulb size={19} />,
    title: "Explain something",
    description: "Help me understand a new topic",
  },
  {
    icon: <Zap size={19} />,
    title: "Write something",
    description: "Create emails, content and ideas",
  },
  {
    icon: <Sparkles size={19} />,
    title: "Learn coding",
    description: "Help me with React and JavaScript",
  },
];

const ChatWindow = ({
  messages,
  onSend,
  onMenuClick,
  isLoading = false,
  streamingText = "",
  onRegenerate,
  onRetry,
  onClearChat,
}: ChatWindowProps) => {
  const hasMessages = messages.length > 0;

  // Reference to the chat scrolling area
  const chatScrollRef = useRef<HTMLElement>(null);

  // Automatically scroll when messages or streaming text change
  useEffect(() => {
    const chatArea = chatScrollRef.current;

    if (chatArea) {
      chatArea.scrollTo({
        top: chatArea.scrollHeight,
        behavior: "auto",
      });
    }
  }, [messages, streamingText, isLoading]);

  return (
    <main className="chat-main">
      {/* Top navigation */}
      <header className="topbar">
        <button
          className="icon-button menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          type="button"
        >
          <Menu size={22} />
        </button>

        <div className="topbar-title">
          <span>AI Assistant</span>
          <span className={`online-status ${isLoading ? "generating" : ""}`}>
            <span className="status-dot" />
            {isLoading ? "Generating..." : "Ready"}
          </span>
        </div>

        <div className="model-label">
          <Sparkles size={15} />
          AI Chat
        </div>

        <button
          className="clear-chat-button"
          onClick={onClearChat}
          disabled={isLoading || !hasMessages}
          title="Clear conversation"
          aria-label="Clear conversation"
          type="button"
        >
          <Trash2 size={18} />
        </button>
      </header>

      {/* Chat content */}
      <section
        className="chat-scroll-area"
        ref={chatScrollRef}
      >
        {!hasMessages ? (
          <div className="welcome-screen">
            <div className="welcome-icon">
              <Sparkles size={30} />
            </div>

            <h1>How can I help you today?</h1>

            <p className="welcome-description">
              Your personal AI assistant is ready to help
              you learn, create and explore new ideas.
            </p>

            <div className="suggestion-grid">
              {suggestions.map((item) => (
                <button
                  key={item.title}
                  className="suggestion-card"
                  onClick={() => onSend(item.description)}
                  disabled={isLoading}
                  type="button"
                >
                  <span className="suggestion-icon">
                    {item.icon}
                  </span>

                  <strong>{item.title}</strong>

                  <span>{item.description}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages-container">
            {messages.map((message, index) => {
              const isLastAssistant =
                message.role === "assistant" &&
                !message.isError &&
                index === messages.length - 1;

              return (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLastAssistant={isLastAssistant}
                  isLoading={isLoading}
                  onRegenerate={onRegenerate}
                  onRetry={onRetry}
                />
              );
            })}

            {/* AI streaming response */}
            {isLoading && (
              <div className="message assistant-message">
                <div className="message-content">
                  {streamingText ? (
                    <>
                      {streamingText}
                      <span className="typing-cursor">▍</span>
                    </>
                  ) : (
                    <div
                      className="typing-indicator"
                      aria-label="AI is thinking"
                      role="status"
                    >
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Message input */}
      <ChatInput
        onSend={onSend}
        disabled={isLoading}
      />
    </main>
  );
};

export default ChatWindow;
