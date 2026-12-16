import React from "react";
import { MessageCircle, Users, X } from "lucide-react";

const ChatHeader = ({
  boardTitle,
  activeCount,
  status,
  onClose,
  closeButtonRef,
}) => {
  const connectionLabel =
    status === "connected"
      ? "Connected"
      : status === "connecting"
        ? "Connecting"
        : status === "error"
          ? "Connection error"
          : "Disconnected";

  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-navy-border px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-accent">
          <MessageCircle className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-text-main">Board chat</h2>
          <p className="truncate text-[11px] text-text-secondary">
            {boardTitle || "Board conversation"}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            className={`h-2 w-2 rounded-full ${
              status === "connected"
                ? "bg-emerald-400"
                : status === "connecting"
                  ? "animate-pulse bg-amber-400"
                  : "bg-slate-500"
            }`}
            aria-hidden="true"
          />
          <span className="max-[360px]:sr-only">{connectionLabel}</span>
        </span>
        <span
          className="inline-flex items-center gap-1 whitespace-nowrap"
          aria-label={`${activeCount} online`}
          title={`${activeCount} online`}
        >
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{activeCount}</span>
        </span>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="ml-0.5 rounded-md p-1.5 text-text-secondary transition-colors hover:bg-navy-hover hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Close board chat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;
