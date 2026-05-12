import { useChat } from "../../context/ChatContext";
import ErrorAlert from "../Common/ErrorAlert";
import LoadingSpinner from "../Common/LoadingSpinner";
import MessageInput from "./MessageInput";
import MessageList from "./MessageList";

const ChatWindow = () => {
  const { currentConversation, loading, error, messages } = useChat();

  return (
    <main className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-4">
        <p className="text-sm text-haze">Conversation</p>
        <h2 className="text-2xl font-semibold">
          {currentConversation?.title || "New Science Thread"}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {error && <ErrorAlert message={error} />}
        {!currentConversation && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-haze">
            Start a new conversation to begin.
          </div>
        )}
        {currentConversation && <MessageList messages={messages} />}
        {loading && <LoadingSpinner />}
      </div>

      <div className="border-t border-white/10 px-6 py-4">
        <MessageInput disabled={!currentConversation || loading} />
      </div>
    </main>
  );
};

export default ChatWindow;
