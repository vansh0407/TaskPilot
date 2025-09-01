"use client"
import './ErrorMessage.css'
function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-container">
      <div className="error-content">
        <svg className="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="error-text">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="retry-button"
        >
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorMessage