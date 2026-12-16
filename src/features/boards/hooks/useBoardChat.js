import { useCallback, useEffect, useRef, useState } from "react";
import * as messageService from "../api/message.api";
import { getApiErrorMessage } from "../../../api/axios";
import { useBoard } from "./useBoard";
import { useAuth } from "../../auth/hooks/useAuth";

const mergeMessages = (...lists) => {
  const byId = new Map();
  lists.flat().forEach((message) => {
    if (message?._id) byId.set(message._id, message);
  });

  return Array.from(byId.values()).sort((left, right) => {
    const timeDifference =
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
    return timeDifference || String(left._id).localeCompare(String(right._id));
  });
};

export const useBoardChat = (boardId, isOpen) => {
  const {
    wsStatus,
    subscribeToSocketEvent,
    sendBoardMessage,
  } = useBoard();
  const { user, accessToken } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [sendError, setSendError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesRef = useRef([]);
  const knownMessageIdsRef = useRef(new Set());
  const isOpenRef = useRef(isOpen);
  const currentUserIdRef = useRef(user?.id || user?._id);
  const generationRef = useRef(0);
  const olderRequestRef = useRef(false);
  const hasMoreRef = useRef(false);

  isOpenRef.current = isOpen;
  currentUserIdRef.current = user?.id || user?._id;

  const updateMessages = useCallback((incoming) => {
    incoming.forEach((message) => {
      if (message?._id) knownMessageIdsRef.current.add(message._id);
    });
    setMessages((current) => {
      const merged = mergeMessages(current, incoming);
      messagesRef.current = merged;
      return merged;
    });
  }, []);

  const retryLatestMessages = useCallback(async (showLoading = true) => {
    const generation = generationRef.current;
    if (showLoading) {
      setLoading(true);
      setHistoryError("");
    }

    try {
      const response = await messageService.getBoardMessages(boardId, {
        limit: 30,
      });
      if (generation !== generationRef.current) return;

      updateMessages([...(response.data || []), ...messagesRef.current]);
      const moreAvailable = Boolean(response.pagination?.hasMore);
      hasMoreRef.current = moreAvailable;
      setHasMore(moreAvailable);
    } catch (error) {
      if (generation === generationRef.current) {
        setHistoryError(
          getApiErrorMessage(error, "Could not load board messages.")
        );
      }
    } finally {
      if (generation === generationRef.current) {
        setLoading(false);
      }
    }
  }, [boardId, updateMessages]);

  useEffect(() => {
    generationRef.current += 1;
    olderRequestRef.current = false;
    hasMoreRef.current = false;

    const unsubscribeMessage = subscribeToSocketEvent(
      "NEW_MESSAGE",
      (event) => {
        const message = event?.message;
        if (!message || String(message.boardId) !== String(boardId)) return;
        const isNewMessage =
          message._id && !knownMessageIdsRef.current.has(message._id);
        updateMessages([message]);
        if (
          isNewMessage &&
          !isOpenRef.current &&
          String(message.sender?.id) !== String(currentUserIdRef.current)
        ) {
          setUnreadCount((count) => count + 1);
        }
      }
    );
    const unsubscribeMessageError = subscribeToSocketEvent(
      "MESSAGE_ERROR",
      (event) => setSendError(event?.message || "Message could not be sent.")
    );

    retryLatestMessages(false);

    return () => {
      generationRef.current += 1;
      unsubscribeMessage();
      unsubscribeMessageError();
    };
  }, [boardId, retryLatestMessages, subscribeToSocketEvent, updateMessages]);

  const loadOlderMessages = useCallback(async () => {
    const oldestMessage = messagesRef.current[0];
    if (
      !boardId ||
      !oldestMessage?._id ||
      !hasMoreRef.current ||
      olderRequestRef.current
    ) {
      return;
    }

    const generation = generationRef.current;
    olderRequestRef.current = true;
    setLoadingOlder(true);
    setHistoryError("");

    try {
      const response = await messageService.getBoardMessages(boardId, {
        limit: 30,
        before: oldestMessage._id,
      });
      if (generation !== generationRef.current) return;

      updateMessages([...(response.data || []), ...messagesRef.current]);
      const moreAvailable = Boolean(response.pagination?.hasMore);
      hasMoreRef.current = moreAvailable;
      setHasMore(moreAvailable);
    } catch (error) {
      if (generation === generationRef.current) {
        setHistoryError(
          getApiErrorMessage(error, "Could not load older messages.")
        );
      }
    } finally {
      if (generation === generationRef.current) {
        olderRequestRef.current = false;
        setLoadingOlder(false);
      }
    }
  }, [boardId, updateMessages]);

  const sendMessage = useCallback(
    (content) => {
      const trimmedContent = content.trim();
      if (!trimmedContent) return false;
      if (trimmedContent.length > 5000) {
        setSendError("Messages can’t exceed 5000 characters.");
        return false;
      }
      if (!accessToken || wsStatus !== "connected") {
        setSendError("Chat is disconnected. Wait for the connection to return.");
        return false;
      }

      setSendError("");
      const sent = sendBoardMessage(trimmedContent);
      if (!sent) {
        setSendError("Chat is disconnected. Wait for the connection to return.");
      }
      return sent;
    },
    [accessToken, sendBoardMessage, wsStatus]
  );

  const clearUnread = useCallback(() => setUnreadCount(0), []);

  return {
    messages,
    loading,
    loadingOlder,
    hasMore,
    historyError,
    sendError,
    unreadCount,
    wsStatus,
    canSend: Boolean(accessToken) && wsStatus === "connected",
    currentUserId: user?.id || user?._id,
    loadOlderMessages,
    retryLatestMessages,
    sendMessage,
    clearUnread,
    clearSendError: () => setSendError(""),
  };
};

export default useBoardChat;
