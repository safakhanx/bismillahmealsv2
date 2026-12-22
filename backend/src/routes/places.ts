import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { autocomplete } from "../controller/placesController.js";

const router: Router = Router();

// Anyone can call this route (beneficiaries aren't logged in while
// registering), so limit it to protect the Ola Maps quota.
const placesLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many address searches. Please wait a minute." },
});

router.get("/autocomplete", placesLimiter, autocomplete);

export default router;
