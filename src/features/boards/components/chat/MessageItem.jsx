import React from "react";

const MessageItem = ({
  message,
  isOwnMessage,
  showSenderName,
  isGrouped,
}) => {
  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <article
      className={`flex ${
        isOwnMessage ? "justify-end" : "justify-start"
      } ${isGrouped ? "mt-1.5" : "mt-4 first:mt-0"}`}
    >
      <div className={`flex min-w-0 max-w-[88%] flex-col ${isOwnMessage ? "items-end" : "items-start"}`}>
        {!isOwnMessage && showSenderName && (
          <p className="mb-1 px-1 text-[11px] font-semibold text-text-secondary">
            {message.sender?.name || "Member"}
          </p>
        )}
        <div
          className={`inline-flex w-fit min-w-14 max-w-full flex-wrap items-end gap-x-2 rounded-2xl px-3 py-2 ${
            isOwnMessage
              ? "rounded-br-sm bg-primary text-white"
              : "rounded-bl-sm border border-navy-border bg-navy-elevated text-text-main"
          }`}
        >
          <p className="min-w-0 max-w-full whitespace-pre-wrap break-words text-[13px] leading-relaxed">
            {message.content}
          </p>
          <time
            className={`shrink-0 text-[10px] leading-4 ${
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
