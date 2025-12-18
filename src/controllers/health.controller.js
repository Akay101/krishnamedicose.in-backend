// src/controllers/health.controller.js
import { getHealthStatus } from "../services/health.service.js";

export const healthCheck = (req, res) => {
  const response = getHealthStatus();
  res.status(200).json(response);
};
