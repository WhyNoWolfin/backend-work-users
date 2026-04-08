import { User } from "@prisma/client";

export interface IUserService {
  getUserById(userId: string, targetId: string): Promise<Omit<User, 'password'>>;
  getAllUsers(requestingUserId: string): Promise<Omit<User, 'password'>[]>;
  toggleUserStatus(
    userId: string,
    targetId: string,
    newStatus: "ACTIVE" | "INACTIVE"
  ): Promise<Omit<User, 'password'>>;
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: string): Promise<Omit<User, 'password'> | null>;
}

export interface IAuthService {
  register(
    email: string,
    password: string,
    fullName: string,
    dateBirth: string
  ): Promise<{ user: Omit<User, 'password'> }>;
  login(email: string, password: string): Promise<{ user: Omit<User, 'password'>; token: string }>;
  logout(token: string): Promise<{ message: string }>;
  validateSession(token: string): Promise<Omit<User, 'password'>>;
}
