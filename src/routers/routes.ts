import { Router } from "express";
import authRoutes from "@/routers/auth.routes";
import userRoutes from "@/routers/user.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);

export default router;