// services/prize.js
import api from "./api";

export const getPrizeStatus = () => api.get("/prize/status");
export const claimPrize = () => api.post("/prize/claim");
