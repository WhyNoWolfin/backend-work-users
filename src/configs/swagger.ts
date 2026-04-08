import swaggerJsdoc from "swagger-jsdoc";
import { env } from "./env";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: env.APP_NAME || "User Management API",
      version: "1.0.0",
      description: "API документация для сервиса управления пользователями",
    },
    servers: [
      {
        url: env.APP_URL || `http://localhost:${process.env.PORT || 3000}/api`,
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [
    "./src/routers/*.ts",
    "./src/routers/*.ts",
  ],
};

export const specs = swaggerJsdoc(options);