import express from "express";
import type { Router } from "express";
import {
  login,
  logout,
  myProfile,
  registerBeneficiary,
  registerOrganizer,
} from "../controller/authController.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter: Router = express.Router();


authRouter.post("/auth/login",login);
authRouter.post("/auth/logout", logout);
authRouter.get("/auth/me", requireAuth, myProfile);
authRouter.post("/auth/register-beneficiary", registerBeneficiary);
authRouter.post("/auth/register-organizer", registerOrganizer);

