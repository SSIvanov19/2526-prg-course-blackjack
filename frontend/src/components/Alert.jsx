import React from "react";

export default function Alert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 mb-5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300">
      <span>{message}</span>
      {onDismiss && (
        <button
          className="bg-transparent border-none text-inherit cursor-pointer p-1 opacity-70 hover:opacity-100 shadow-none"
          onClick={onDismiss}
        >
          ✕
        </button>
      )}
    </div>
  );
}
