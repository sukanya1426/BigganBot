const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-2 text-haze">
      <span className="text-xs">AI is typing</span>
      <div className="flex gap-1">
        <span className="h-2 w-2 animate-bounce rounded-full bg-ember [animation-delay:0ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-ember [animation-delay:150ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-ember [animation-delay:300ms]" />
      </div>
    </div>
  );
};

export default TypingIndicator;
