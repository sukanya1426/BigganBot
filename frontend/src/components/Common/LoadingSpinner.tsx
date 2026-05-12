const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center py-6 text-haze">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-ember border-t-transparent" />
    </div>
  );
};

export default LoadingSpinner;
