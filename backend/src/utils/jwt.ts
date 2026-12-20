import jwt from "jsonwebtoken";
import type { UserRole } from "../models/models.js";

export const ttl = Number(process.env.JWT_EXPIRES || 1) * 24* 60 * 60 * 1000;

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  email?: string;
  phone?: string;
  locality: string;
  title?: string;
  beneficiaryId?: string;
}
interface SessionPayload extends SessionUser {
  exp: number;
}
export function signToken(user: SessionPayload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required.");
  }

  return jwt.sign({ id: String(user.id) }, secret, {
    expiresIn: Number(process.env.JWT_EXPIRES || 1) * 24 * 60 * 60,
    algorithm: "HS256",
  });
}



export function getCookieOptions(keepLoggedIn = false) {
  const isProd = process.env["NODE_ENV"] === "production";

  return {
    httpOnly: true,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    secure: isProd,
    ...(keepLoggedIn ? { maxAge: ttl } : {}),
    path: "/",
  };
}
