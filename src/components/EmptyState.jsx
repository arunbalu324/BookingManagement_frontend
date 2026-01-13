const EmptyState = ({ message, actionLabel, onAction }) => {
  return (
    <div className="empty-state">
      <p>{message}</p>
      {onAction && (
        <button onClick={onAction} className="action-button">
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;

