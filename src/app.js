import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import bodyParser from "body-parser";

import healthRoutes from "./routes/health.routes.js";
import slotRoutes from "./routes/slot.route.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import { razorpayWebhook } from "./controllers/razorpay.webhook.controller.js";
import errorHandler from "./middlewares/error.middleware.js";

const app = express();

// Basic middlewares
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// 🔴 razorpay WEBHOOK — MUST COME BEFORE express.json()
app.post(
  "/api/payments/webhook",
  bodyParser.raw({ type: "application/json" }),
  razorpayWebhook
);
// JSON parser for all OTHER routes
app.use(express.json());

// Routes
app.use("/api/health", healthRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/appointments", appointmentRoutes);

// Error handler
app.use(errorHandler);

export default app;
