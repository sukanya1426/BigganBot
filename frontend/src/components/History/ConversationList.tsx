import { useState } from "react";
import { useChat } from "../../context/ChatContext";
import ConversationItem from "./ConversationItem";
import SearchBar from "./SearchBar";
import LoadingSpinner from "../Common/LoadingSpinner";

const ConversationList = () => {
  const {
    conversations,
    currentConversation,
    startConversation,
    loadConversation,
    loading,
    searchConversations
  } = useChat();
  const [query, setQuery] = useState("");

  const handleSearch = async (value: string) => {
    setQuery(value);
    if (value.trim().length > 1) {
      await searchConversations(value.trim());
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="p-6">
        <button
          onClick={() => startConversation()}
          className="w-full rounded-xl bg-ember px-4 py-3 text-sm font-semibold text-midnight"
        >
          New Conversation
        </button>
      </div>

      <div className="px-6 pb-4">
        <SearchBar value={query} onChange={handleSearch} />
      </div>

      {loading && <LoadingSpinner />}

      <div className="flex-1 space-y-2 overflow-y-auto px-6 pb-6">
        {conversations.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            conversation={conversation}
            active={currentConversation?.id === conversation.id}
            onSelect={() => loadConversation(conversation.id)}
          />
        ))}
        {!loading && conversations.length === 0 && (
          <p className="text-sm text-haze">No conversations yet.</p>
        )}
      </div>
    </div>
  );
};

export default ConversationList;
