import { Router } from "express";
import { UserController } from "@/controllers/user.controller";
import { authenticate } from "@/middlewares/auth.middleware";

const router = Router();

// Получить профиль пользователя (админ или сам пользователь)
// Используем :id как targetId
router.get("/:id", authenticate, UserController.getUserById);

// Получить всех пользователей (только админ)
router.get("/", authenticate, UserController.getAllUsers);

// Заблокировать/разблокировать пользователя (админ или сам)
// Используем :id как targetId
router.patch("/:id/status", authenticate, UserController.toggleUserStatus);

export default router;