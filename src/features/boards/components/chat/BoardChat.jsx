import React from "react";
import { useBoard } from "../../hooks/useBoard";
import { useBoardChat } from "../../hooks/useBoardChat";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const BoardChat = ({ boardId, boardTitle }) => {
  const { activeUsers } = useBoard();
  const {
    messages,
    loading,
    loadingOlder,
    hasMore,
    historyError,
    sendError,
    wsStatus,
    canSend,
    currentUserId,
    loadOlderMessages,
    retryLatestMessages,
    sendMessage,
    clearSendError,
  } = useBoardChat(boardId);

  return (
    <aside className="flex h-[42%] min-h-64 w-full shrink-0 flex-col overflow-hidden bg-navy-sidebar lg:h-full lg:w-[340px] lg:border-l lg:border-navy-border">
      <ChatHeader
        boardTitle={boardTitle}
        activeCount={activeUsers.length}
        status={wsStatus}
      />
      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        loading={loading}
        loadingOlder={loadingOlder}
        hasMore={hasMore}
        historyError={historyError}
        onLoadOlder={hasMore ? loadOlderMessages : retryLatestMessages}
      />
      <MessageInput
        canSend={canSend}
        error={sendError}
        onSend={sendMessage}
        onClearError={clearSendError}
      />
    </aside>
  );
};

export default BoardChat;
