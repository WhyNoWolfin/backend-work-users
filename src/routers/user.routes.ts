import { Router } from "express";
import { UserController } from "@/controllers/user.controller";
import { authenticate } from "@/middlewares/auth.middleware";
import { validate } from "@/middlewares/validation.middleware";
import {
  getUserByIdSchema,
  toggleUserStatusSchema,
  getAllUsersSchema,
} from "@/validation/user.validation";

/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: 550e8400-e29b-41d4-a716-446655440000
 *         email:
 *           type: string
 *           example: user@example.com
 *         fullName:
 *           type: string
 *           example: Иванов Иван Иванович
 *         role:
 *           type: string
 *           enum: [ADMIN, USER]
 *           example: USER
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *           example: ACTIVE
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: 2023-01-01T00:00:00.000Z
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: 2023-01-01T00:00:00.000Z
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: Сообщение об ошибке
 *         details:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *                 example: email
 *               message:
 *                 type: string
 *                 example: Некорректный формат email
 */

/**
 * @openapi
 * tags:
 *   name: Users
 *   description: Управление пользователями
 */
const router = Router();

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Получить пользователя по ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID пользователя
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Информация о пользователе
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Пользователь не аутентифицирован
 *       403:
 *         description: Недостаточно прав для просмотра другого пользователя
 *       404:
 *         description: Пользователь не найден
 */
router.get(
  "/:id",
  authenticate,
  validate(getUserByIdSchema),
  UserController.getUserById,
);

/**
 * @openapi
 * /users:
 *   get:
 *     summary: Получить список всех пользователей
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список пользователей
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: Пользователь не аутентифицирован
 *       403:
 *         description: Недостаточно прав для просмотра списка пользователей
 */
router.get(
  "/",
  authenticate,
  validate(getAllUsersSchema),
  UserController.getAllUsers,
);

/**
 * @openapi
 * /users/{id}/status:
 *   patch:
 *     summary: Изменить статус пользователя
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID пользователя
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *                 example: INACTIVE
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Статус пользователя изменен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Статус пользователя обновлён на INACTIVE
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Пользователь не аутентифицирован
 *       403:
 *         description: Недостаточно прав для изменения другого пользователя
 *       404:
 *         description: Пользователь не найден
 */
router.patch(
  "/:id/status",
  authenticate,
  validate(toggleUserStatusSchema),
  UserController.toggleUserStatus,
);

export default router;