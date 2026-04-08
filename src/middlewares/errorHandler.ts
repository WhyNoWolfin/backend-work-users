import type { Request, Response, NextFunction } from "express";
import { HttpException } from "@/utils/httpException";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof HttpException) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.errors && { details: err.errors }),
    });
  }

  console.error(err);
  return res.status(500).json({
    error: "Internal Server Error",
  });
};