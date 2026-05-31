import { Router, type IRouter } from "express";
import healthRouter from "./health";
import staffRouter from "./staff";
import portalRouter from "./portal";
import announcementsRouter from "./announcements";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(staffRouter);
router.use(portalRouter);
router.use(announcementsRouter);
router.use(settingsRouter);

export default router;
