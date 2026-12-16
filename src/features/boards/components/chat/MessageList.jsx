import React, { useLayoutEffect, useRef } from "react";
import { LoaderCircle, MessageSquareText } from "lucide-react";
import MessageItem from "./MessageItem";

const MessageList = ({
  messages,
  currentUserId,
  loading,
  loadingOlder,
  hasMore,
  historyError,
  onLoadOlder,
}) => {
  const listRef = useRef(null);
  const previousRef = useRef({ messages: [], height: 0, nearBottom: true });

  useLayoutEffect(() => {
    const element = listRef.current;
    if (!element) return;

    const previous = previousRef.current;
    const previousIds = new Set(previous.messages.map((message) => message._id));
    const prepended =
      previous.messages.length > 0 &&
      messages.length > previous.messages.length &&
      previous.messages.some((message) => message._id === messages[0]?._id) ===
        false &&
      messages.some((message) => previousIds.has(message._id));

    if (prepended) {
      element.scrollTop += element.scrollHeight - previous.height;
    } else if (previous.messages.length === 0 || previous.nearBottom) {
      element.scrollTop = element.scrollHeight;
    }

    previousRef.current = {
      messages,
      height: element.scrollHeight,
      nearBottom:
        element.scrollHeight - element.scrollTop - element.clientHeight < 120,
    };
  }, [messages]);

  const handleScroll = (event) => {
    const element = event.currentTarget;
    previousRef.current.nearBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight < 120;
    if (element.scrollTop <= 24 && hasMore && !loadingOlder) {
      onLoadOlder();
    }
  };

  return (
    <div
      ref={listRef}
      onScroll={handleScroll}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-4 custom-scrollbar"
      aria-live="polite"
      aria-label="Board chat messages"
    >
      {loadingOlder && (
        <div className="mb-3 flex items-center justify-center gap-2 text-xs text-text-secondary">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
          Loading older messages
        </div>
      )}
      {!loading && historyError && (
        <button
          type="button"
          onClick={onLoadOlder}
          className="w-full rounded-md border border-status-error/30 bg-status-error/10 px-3 py-2 text-left text-xs text-red-300"
        >
          {historyError} Retry
        </button>
      )}
      {loading ? (
        <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 text-xs text-text-secondary">
          <LoaderCircle className="h-5 w-5 animate-spin text-accent" />
          Loading messages…
        </div>
      ) : messages.length === 0 ? (
        <div className="flex h-full min-h-40 flex-col items-center justify-center px-6 text-center">
          <MessageSquareText className="mb-3 h-8 w-8 text-text-secondary/70" />
          <p className="text-sm font-semibold text-text-main">No messages yet</p>
          <p className="mt-1 text-xs text-text-secondary">
            Start the conversation with your board.
          </p>
        </div>
      ) : (
        messages.map((message, index) => {
          const senderId =
            message.sender?.id || message.senderId || `message-${message._id}`;
          const previousMessage = messages[index - 1];
          const previousSenderId = previousMessage
            ? previousMessage.sender?.id ||
              previousMessage.senderId ||
              `message-${previousMessage._id}`
            : null;
          const isGrouped =
            previousMessage &&
            String(senderId) === String(previousSenderId);

          return (
            <MessageItem
              key={message._id}
              message={message}
              isOwnMessage={String(senderId) === String(currentUserId)}
              showSenderName={!isGrouped}
              isGrouped={Boolean(isGrouped)}
            />
          );
        })
      )}
    </div>
  );
};

export default MessageList;
