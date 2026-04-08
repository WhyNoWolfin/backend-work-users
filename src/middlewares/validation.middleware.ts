import type { Request, Response, NextFunction } from "express";
import { ZodObject, ZodError } from "zod";
import { HttpException } from "@/utils/httpException";

export const validate =
  (schema: ZodObject) => (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((e) => ({
          field: e.path.join("."),
          message: e.message,
        }));

        throw new HttpException(400, "Ошибка валидации", errors);
      }
      next(error);
    }
  };
