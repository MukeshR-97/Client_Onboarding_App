import React from "react";

export default function Modal({ visible, onClose, title, children }) {
  if (!visible) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{title}</h2>
        <div className="modal-content">{children}</div>
        <button className="btn close-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}