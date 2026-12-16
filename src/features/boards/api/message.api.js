import api from "../../../api/axios";

export const getBoardMessages = async (boardId, { limit = 30, before } = {}) => {
  const params = { limit };
  if (before) params.before = before;

  const response = await api.get(`/boards/${boardId}/messages`, { params });
  return response.data;
};
