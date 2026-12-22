import { Router, type IRouter } from "express";
import authRouter from "./auth.js";
import placesRouter from "./places.js";


const router: IRouter = Router();

router.use("/auth", authRouter);
router.use("/places", placesRouter);

export default router;