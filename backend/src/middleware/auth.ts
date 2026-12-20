import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { UserModel, type UserRole } from "../models/models.js";
import type { SessionUser } from "../utils/jwt.js";

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

interface SessionPayload {
  id: string;
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.session as string | undefined;
    const secret = process.env.JWT_SECRET;
    if (!token || !secret) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }

    const payload = jwt.verify(token, secret) as SessionPayload;
    const user = await UserModel.findOne({
      _id: payload.id,
      active: true,
    });
    if (!user) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
      phone: user.phone,
      locality: user.locality,
      title: user.title,
      beneficiaryId: user.beneficiaryId?.toString(),
    };
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized." });
  }
};

// Use after requireAuth, e.g. requireRole("organizer")
export const requireRole =
  (role: UserRole) => (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized." });
      return;
    }
    if (req.user.role !== role) {
      res.status(403).json({ error: "Forbidden." });
      return;
    }
    next();
  };
