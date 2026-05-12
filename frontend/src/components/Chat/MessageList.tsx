import { useEffect, useRef } from "react";
import { Message } from "../../types";
import { useChat } from "../../context/ChatContext";

const MessageList: React.FC<{ messages: Message[] }> = ({ messages }) => {
  const { editMessage, deleteMessage } = useChat();
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleEdit = (message: Message) => {
    const nextContent = window.prompt("Edit message", message.content);
    if (nextContent && nextContent !== message.content) {
      editMessage(message.id, nextContent);
    }
  };

  return (
    <div className="space-y-4">
      {messages.map((message) => {
        const isUser = message.role === "user";
        return (
          <div
            key={message.id}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xl rounded-2xl px-4 py-3 text-sm shadow-sm ${
                isUser
                  ? "bg-ember text-midnight"
                  : "bg-white/10 text-pearl"
              }`}
            >
              <p>{message.content}</p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-midnight/70">
                {isUser && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(message)}
                      className="text-midnight/70 hover:text-midnight"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteMessage(message.id)}
                      className="text-midnight/70 hover:text-midnight"
                    >
                      Delete
                    </button>
                  </div>
                )}
                {message.createdAt && (
                  <span className="text-midnight/60">
                    {new Date(message.createdAt).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
};

export default MessageList;
