const ErrorAlert: React.FC<{ message: string }> = ({ message }) => {
  return (
    <div className="rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">
      {message}
    </div>
  );
};

export default ErrorAlert;
