import { Conversation } from "../../types";

const ConversationItem: React.FC<{
  conversation: Conversation;
  active: boolean;
  onSelect: () => void;
}> = ({ conversation, active, onSelect }) => {
  return (
    <button
      onClick={onSelect}
      className={`w-full rounded-xl border px-4 py-3 text-left transition ${
        active
          ? "border-ember bg-ember/10"
          : "border-white/10 bg-white/5 hover:border-white/30"
      }`}
    >
      <h4 className="text-sm font-semibold">
        {conversation.title || "Untitled conversation"}
      </h4>
      <p className="mt-1 text-xs text-haze">
        {conversation.updatedAt
          ? new Date(conversation.updatedAt).toLocaleDateString()
          : "Just now"}
      </p>
    </button>
  );
};

export default ConversationItem;
