import React from "react";

const MessageItem = ({ message, isOwnMessage }) => {
  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <article
      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
    >
      <div className="max-w-[88%]">
        {!isOwnMessage && (
          <p className="mb-1 px-1 text-[11px] font-semibold text-text-secondary">
            {message.sender?.name || "Member"}
          </p>
        )}
        <div
          className={`rounded-2xl px-3.5 py-2.5 ${
            isOwnMessage
              ? "rounded-br-sm bg-primary text-white"
              : "rounded-bl-sm border border-navy-border bg-navy-elevated text-text-main"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed">
            {message.content}
          </p>
          <time
            className={`mt-1 block text-right text-[10px] ${
              isOwnMessage ? "text-blue-100/75" : "text-text-secondary"
            }`}
            dateTime={message.createdAt}
          >
            {time}
          </time>
        </div>
      </div>
    </article>
  );
};

export default MessageItem;
