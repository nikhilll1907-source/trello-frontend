import React, { useLayoutEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

const MAX_LENGTH = 5000;
const MAX_TEXTAREA_HEIGHT = 112;

const MessageInput = ({
  canSend,
  error,
  onSend,
  onClearError,
}) => {
  const [content, setContent] = useState("");
  const textareaRef = useRef(null);
  const trimmedContent = content.trim();
  const showCharacterCount = content.length >= MAX_LENGTH * 0.8;

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    const contentHeight = textarea.scrollHeight;
    textarea.style.height = `${Math.min(contentHeight, MAX_TEXTAREA_HEIGHT)}px`;
    textarea.style.overflowY =
      contentHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, [content]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!trimmedContent || trimmedContent.length > MAX_LENGTH || !canSend) return;

    if (onSend(trimmedContent)) {
      setContent("");
    }
  };

  return (
    <div className="shrink-0 border-t border-navy-border p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      {error && (
        <div
          role="alert"
          className="mb-2 flex items-start justify-between gap-3 rounded-md border border-status-error/30 bg-status-error/10 px-3 py-2 text-xs text-red-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onClearError}
            className="shrink-0 text-red-200 hover:text-white"
            aria-label="Dismiss message error"
          >
            ×
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="board-chat-message" className="sr-only">
            Write a message
          </label>
          <textarea
            ref={textareaRef}
            id="board-chat-message"
            rows={1}
            maxLength={MAX_LENGTH}
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              if (error) onClearError();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder={canSend ? "Message the board…" : "Chat disconnected"}
            disabled={!canSend}
            className="input-dark min-h-[42px] max-h-28 resize-none overflow-y-hidden transition-[height] duration-150 ease-out"
          />
          <p className="mt-1 flex justify-between text-[10px] text-text-secondary">
            <span>Enter to send · Shift+Enter for newline</span>
            {showCharacterCount && (
              <span className="ml-2 shrink-0 tabular-nums">
                {content.length}/{MAX_LENGTH}
              </span>
            )}
          </p>
        </div>
        <button
          type="submit"
          disabled={!canSend || !trimmedContent || content.length > MAX_LENGTH}
          className="mb-5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
