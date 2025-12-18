// src/services/health.service.js
export const getHealthStatus = () => {
  return {
    status: "OK",
    service: "Krishna Consultation Backend",
    timestamp: new Date(),
  };
};
