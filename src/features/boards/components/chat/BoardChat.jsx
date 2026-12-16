import React, { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useBoard } from "../../hooks/useBoard";
import { useBoardChat } from "../../hooks/useBoardChat";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const BoardChat = ({ boardId, boardTitle, assistantOpen = false }) => {
  const { activeUsers } = useBoard();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const toggleRef = useRef(null);
  const closeButtonRef = useRef(null);
  const {
    messages,
    loading,
    loadingOlder,
    hasMore,
    historyError,
    sendError,
    unreadCount,
    wsStatus,
    canSend,
    currentUserId,
    loadOlderMessages,
    retryLatestMessages,
    sendMessage,
    clearSendError,
    clearUnread,
  } = useBoardChat(boardId, isOpen);

  useEffect(() => {
    if (!isOpen || !window.matchMedia("(max-width: 639px)").matches) return;

    const main = panelRef.current?.closest("main");
    if (!main) return;

    const previousOverflow = main.style.overflow;
    main.style.overflow = "hidden";

    return () => {
      main.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const toggleChat = () => {
    if (!isOpen) clearUnread();
    setIsOpen((open) => !open);
  };

  const closeChat = useCallback(() => {
    setIsOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeChat();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeChat, isOpen]);

  const panelId = `board-chat-panel-${boardId}`;
  const chatToggleVisible = !isOpen && !assistantOpen;

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={toggleChat}
        aria-label={
          isOpen
            ? "Close board chat"
            : unreadCount
              ? `Open board chat, ${unreadCount} unread messages`
              : "Open board chat"
        }
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-hidden={!chatToggleVisible}
        inert={!chatToggleVisible}
        className={`fixed bottom-20 right-4 z-[55] flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-accent text-white shadow-xl shadow-black/40 transition duration-200 hover:scale-105 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E] active:scale-95 sm:right-6 ${
          !chatToggleVisible
            ? "pointer-events-none scale-90 opacity-0"
            : "pointer-events-auto scale-100 opacity-100"
        }`}
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
        {unreadCount > 0 && chatToggleVisible && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#0B0C0E] bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <section
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-label="Board chat"
        aria-modal={
          isOpen && window.matchMedia("(max-width: 639px)").matches
            ? "true"
            : undefined
        }
        aria-hidden={!isOpen}
        inert={!isOpen}
        onClick={(event) => event.stopPropagation()}
        className={`fixed bottom-36 right-4 z-[60] flex h-auto max-h-[65dvh] min-h-[19rem] w-[min(350px,calc(100vw-2rem))] max-w-none flex-col overflow-hidden rounded-2xl border border-navy-border bg-navy-card shadow-2xl shadow-black/50 transition-[opacity,transform] duration-200 ease-out sm:right-6 max-[639px]:inset-0 max-[639px]:h-[100dvh] max-[639px]:max-h-[100dvh] max-[639px]:min-h-0 max-[639px]:w-full max-[639px]:rounded-none ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-[0.98] opacity-0"
        }`}
      >
        <ChatHeader
          boardTitle={boardTitle}
          activeCount={activeUsers.length}
          status={wsStatus}
          onClose={closeChat}
          closeButtonRef={closeButtonRef}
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
      </section>
    </>
  );
};

export default BoardChat;
