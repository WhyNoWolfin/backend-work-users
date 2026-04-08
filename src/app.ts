import express from "express";
import helmet from "helmet";
import cors from "cors";
import router from "./routers/routes";
import { errorHandler } from "./middlewares/errorHandler";
import { globalRateLimiter } from "./configs/rateLimit";
import { specs } from "@/configs/swagger";
import swaggerUi from "swagger-ui-express";

const app = express();

app.use(globalRateLimiter);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }),
);

app.use(
  helmet({
    hsts: false,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs, {
    explorer: true, // Показывает интерактивный интерфейс
    customCss: ".swagger-ui .topbar { display: none }", // Убирает верхнюю панель
  })
);

app.use("/api", router);

app.use(errorHandler);

export default app;