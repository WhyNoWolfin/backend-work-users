import { AuthService } from "@/services/auth.service";
import { HttpException } from "@/utils/httpException";
import type { Request, Response } from "express";

export class AuthController {
  static async register(req: Request, res: Response) {
    const { email, password, fullName, dateBirth } = req.body;

    const { user } = await AuthService.register(email, password, fullName, dateBirth);
    res.status(201).json({ message: "User registered successfully", user });
  }

  static async login(req: Request, res: Response) {
    const { email, password } = req.body;

    const { user, token } = await AuthService.login(email, password);
    res.json({ message: "Logged in successfully", user, token });
  }

  static async logout(req: Request, res: Response) {
    const token = req.body

    if (!token) {
      throw new HttpException(400, "Токен не предоставлен");
    }

    const result = await AuthService.logout(token);
    res.json(result);
  }
}