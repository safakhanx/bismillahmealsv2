import { Router } from "express";
import {
  login,
  logout,
  myProfile,
  registerBeneficiary,
  registerOrganizer,
} from "../controller/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router: Router = Router();


router.post("/login",login);
router.post("/logout", logout);
router.get("/me", requireAuth, myProfile);
router.post("/register-beneficiary", registerBeneficiary);
router.post("/register-organizer", registerOrganizer);

export default router;

