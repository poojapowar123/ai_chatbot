
import {
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import type { Chat } from "../types/chat";

interface SidebarProps {
  isOpen: boolean;
  chats: Chat[];
  activeChatId: string | null;
  onClose: () => void;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
}

const Sidebar = ({
  isOpen,
  chats,
  activeChatId,
  onClose,
  onNewChat,
  onSelectChat,
  onDeleteChat,
}: SidebarProps) => {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <h2>AI Assistant</h2>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <button
          className="new-chat-button"
          onClick={onNewChat}
        >
          <Plus size={18} />
          <span>New Chat</span>
        </button>

        <div className="chat-history">
          <p className="history-heading">Your Conversations</p>

          {chats.length === 0 ? (
            <p className="empty-history">
              Your conversations will appear here.
            </p>
          ) : (
            <div className="chat-history-list">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`chat-history-item ${
                    activeChatId === chat.id ? "active" : ""
                  }`}
                >
                  <button
                    className="chat-history-select"
                    onClick={() => onSelectChat(chat.id)}
                    title={chat.title}
                  >
                    <MessageSquare size={16} />

                    <span>{chat.title}</span>
                  </button>

                  <button
                    className="chat-history-delete"
                    onClick={() => onDeleteChat(chat.id)}
                    aria-label={`Delete ${chat.title}`}
                    title="Delete conversation"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <p>AI Chatbot</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
