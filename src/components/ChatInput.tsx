
import { useState, useRef } from "react";
import type { KeyboardEvent, ChangeEvent } from "react";
import { ArrowUp, Paperclip } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const ChatInput = ({
  onSend,
  disabled = false,
}: ChatInputProps) => {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const value = input.trim();

    if (!value || disabled) return;

    onSend(value);
    setInput("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);

    // Automatically adjust textarea height
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(
      e.target.scrollHeight,
      160
    )}px`;
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input-wrapper">
      <div className="chat-input-box">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message your AI assistant..."
          rows={1}
          aria-label="Type your message"
          disabled={disabled}
        />

        <div className="input-actions">
          <button
            className="attachment-button"
            type="button"
            aria-label="Attachments coming soon"
            title="Attachments coming soon"
            disabled
          >
            <Paperclip size={19} />
          </button>

          <button
            className="send-button"
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || disabled}
            aria-label="Send message"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </div>

      <p className="input-disclaimer">
        AI can make mistakes. Verify important information.
      </p>
    </div>
  );
};

export default ChatInput;
