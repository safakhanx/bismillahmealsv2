import { type Response } from "express";
import { signToken, type SessionUser, getCookieOptions, ttl } from "../utils/jwt.js";

export const setSessionCookie = (
  res: Response,
  user: SessionUser,
  keepLoggedIn = false,
) => {
  const token = signToken({ ...user, exp: Date.now() + ttl });
  res.cookie("session", token, getCookieOptions(keepLoggedIn));
};
