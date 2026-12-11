
import { Bot, User, Copy, Check, RefreshCw } from "lucide-react";
import { useState } from "react";
import type { Message } from "../types/chat";
import MarkdownRenderer from "./MarkdownRenderer";

interface ChatMessageProps {
  message: Message;
  onRegenerate?: () => void;
  onRetry?: () => void;
  isLastAssistant?: boolean;
  isLoading?: boolean;
}

const ChatMessage = ({
  message,
  onRegenerate,
  onRetry,
  isLastAssistant = false,
  isLoading = false,
}: ChatMessageProps) => {
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";
  const isErrorMessage = !isUser && message.isError === true;

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Unable to copy message:", error);
      setCopied(false);
    }
  };

  return (
    <div
      className={`message-row ${isUser ? "user-row" : ""
        } ${isErrorMessage ? "error-row" : ""}`}
    >
      <div className={`message-avatar ${isUser ? "user-avatar" : ""}`}>
        {isUser ? <User size={18} /> : <Bot size={19} />}
      </div>

      <div className="message-content">
        <div className="message-author">
          {isUser ? "You" : "AI Assistant"}
        </div>

        <div className="message-text">
          {isUser ? (
            message.content
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>

        {!isUser && (
          <div className="message-actions">
            <button
              onClick={copyMessage}
              title="Copy response"
              aria-label="Copy response"
              type="button"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>

            {isErrorMessage ? (
              <button
                onClick={onRetry}
                disabled={isLoading || !onRetry}
                title="Retry request"
                aria-label="Retry request"
                type="button"
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            ) : (
              isLastAssistant && (

                <button
                  onClick={onRegenerate}
                  disabled={isLoading || !onRegenerate}
                  title="Regenerate response"
                  aria-label="Regenerate response"
                  type="button"
                >
                  <RefreshCw size={16} />
                </button>

              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
