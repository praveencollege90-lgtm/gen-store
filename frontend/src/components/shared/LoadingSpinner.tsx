interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export function LoadingSpinner({ size = 'md', text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'loading-spinner-sm w-6 h-6 border-2',
    md: 'loading-spinner-md w-10 h-10 border-3',
    lg: 'loading-spinner-lg w-16 h-16 border-4',
  };

  return (
    <div className="loading-spinner-container flex flex-col items-center justify-center">
      {/* Spinner */}
      <div
        className={`loading-spinner ${sizeClasses[size]} border-gray-200 border-t-blue-600 rounded-full animate-spin`}
      />

      {/* Loading Text */}
      {text && <p className="loading-spinner-text mt-4 text-gray-600">{text}</p>}
    </div>
  );
}
