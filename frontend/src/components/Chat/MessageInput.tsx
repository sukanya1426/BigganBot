import { useState } from "react";
import { useChat } from "../../context/ChatContext";
import TypingIndicator from "./TypingIndicator";

const MessageInput: React.FC<{ disabled?: boolean }> = ({ disabled }) => {
  const { sendMessage, loading } = useChat();
  const [content, setContent] = useState("");

  const handleSend = async () => {
    if (!content.trim()) {
      return;
    }
    await sendMessage(content.trim());
    setContent("");
  };

  return (
    <div className="space-y-3">
      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSend();
          }
        }}
        disabled={disabled}
        className="h-24 w-full resize-none rounded-2xl border border-white/10 bg-midnight/60 px-4 py-3 text-pearl focus:border-ember focus:outline-none disabled:opacity-60"
        placeholder="Ask a science question..."
      />
      <div className="flex items-center justify-between text-sm text-haze">
        <span>{content.length}/4000</span>
        <div className="flex items-center gap-4">
          {loading && <TypingIndicator />}
          <button
            onClick={handleSend}
            disabled={disabled || !content.trim()}
            className="rounded-full bg-ember px-5 py-2 font-semibold text-midnight transition hover:opacity-90 disabled:opacity-60"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;
