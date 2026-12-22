import React from "react";
import PropTypes from "prop-types";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from "./Icons";

const formatType = (type) => {
  if (!type) return "";
  const trimmed = type.trim().toLowerCase();
  if (trimmed === "danger") return "Error";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

const renderIcon = (type) => {
  switch (type) {
    case "danger":
    case "warning":
      return <AlertTriangleIcon size={16} />;
    case "info":
      return <InfoIcon size={16} />;
    case "success":
    default:
      return <CheckCircleIcon size={16} />;
  }
};

export default function Alert({ alert, onClose }) {
  if (!alert) return null;

  const normalizedType = (alert.type || "info").trim().toLowerCase();

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      <div className={`toast toast--${normalizedType}`} role="status">
        <span className="toast-icon">{renderIcon(normalizedType)}</span>
        <span className="toast-text">
          <strong className="toast-type">{formatType(normalizedType)}:</strong>
          {alert.msg}
        </span>
        {onClose && (
          <button
            type="button"
            className="toast-close"
            onClick={onClose}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

Alert.propTypes = {
  alert: PropTypes.shape({
    msg: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
  }),
  onClose: PropTypes.func,
};
