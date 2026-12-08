import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sessionsRouter from "./sessions";
import cronRouter from "./cron";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sessionsRouter);
router.use(cronRouter);

export default router;
