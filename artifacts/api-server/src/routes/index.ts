import { Router, type IRouter } from "express";
import healthRouter from "./health";
import staffRouter from "./staff";
import portalRouter from "./portal";

const router: IRouter = Router();

router.use(healthRouter);
router.use(staffRouter);
router.use(portalRouter);

export default router;
