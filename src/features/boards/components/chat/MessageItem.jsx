import React from "react";

const MessageItem = ({
  message,
  isOwnMessage,
  showSenderName,
  isGrouped,
  isLastInStreak,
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
          className={`inline-flex w-fit min-w-12 max-w-full break-words [overflow-wrap:anywhere] rounded-2xl px-3 py-1.5 ${
            isOwnMessage
              ? `bg-primary text-white ${
                  isGrouped ? "rounded-tr-md" : "rounded-tr-2xl"
                } ${isLastInStreak ? "rounded-br-sm" : "rounded-br-2xl"}`
              : `border border-navy-border bg-navy-elevated text-text-main ${
                  isGrouped ? "rounded-tl-md" : "rounded-tl-2xl"
                } ${isLastInStreak ? "rounded-bl-sm" : "rounded-bl-2xl"}`
          }`}
        >
          <p className="min-w-0 max-w-full whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[13px] leading-relaxed">
            {message.content}
          </p>
        </div>
        {isLastInStreak && (
          <time
            className={`mt-0.5 px-1 text-[10px] leading-4 ${
              isOwnMessage ? "text-blue-100/75" : "text-text-secondary"
            }`}
            dateTime={message.createdAt}
          >
            {time}
          </time>
        )}
      </div>
    </article>
  );
};

export default MessageItem;
