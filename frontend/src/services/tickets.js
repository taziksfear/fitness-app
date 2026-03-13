// services/tickets.js
import api from "./api";

export const getTickets = () => api.get("/tickets");
export const getTicket = (id) => api.get(`/tickets/${id}`);
export const createTicket = (data) => api.post("/tickets", data);
export const updateTicket = (id, data) => api.put(`/tickets/${id}`, data);
export const getComments = (ticketId) =>
  api.get(`/tickets/${ticketId}/comments`);
export const addComment = (ticketId, content) =>
  api.post(`/tickets/${ticketId}/comments`, { content });
