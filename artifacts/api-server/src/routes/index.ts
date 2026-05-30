import { Router, type IRouter } from "express";
import healthRouter from "./health";
import staffRouter from "./staff";
import portalRouter from "./portal";
import announcementsRouter from "./announcements";
import settingsRouter from "./settings";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(staffRouter);
router.use(portalRouter);
router.use(announcementsRouter);
router.use(settingsRouter);
router.use(authRouter);

export default router;
