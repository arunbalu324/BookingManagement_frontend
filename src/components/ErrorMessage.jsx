const ErrorMessage = ({ error, onRetry }) => {
  return (
    <div className="error-message">
      <p>Error: {error}</p>
      {onRetry && (
        <button onClick={onRetry} className="retry-button">
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;

