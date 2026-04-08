import "@/configs/env";

import app from "./app";
import { prisma } from "@/configs/prisma";
import { createTerminus } from "@godaddy/terminus";
import { databaseCheck } from "@/checks/database.check";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

const onSignal = async () => {
  console.log("Cleanup started: Server is receiving a shutdown signal...");
};

const onShutdown = async () => {
  console.log("Cleanup in progress: Closing database connection...");
  await prisma.$disconnect();
  console.log("Cleanup complete: System is shutting down.");
};

const healthChecks = {
  "/health": async () => {
    await databaseCheck();
    
    return {
      status: "UP",
      database: "Connected",
    };
  },
};

createTerminus(server, {
  signal: "SIGTERM",
  signals: ["SIGINT"],
  healthChecks,
  onSignal,
  onShutdown,
  // beforeShutdown: Wait for 5s to allow load balancers to stop sending traffic
  beforeShutdown: () => new Promise((resolve) => setTimeout(resolve, 5000)),
});