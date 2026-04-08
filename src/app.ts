import express from "express";
import helmet from "helmet";
import cors from "cors"
import router from "./routers/routes";

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  })
);

// Security
app.use(helmet({
    hsts: false,
  })
);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;