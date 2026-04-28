import { Router, type IRouter } from "express";
import healthRouter from "./health";
import careersRouter from "./careers";
import extractRouter from "./extract";
import historyRouter from "./history";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(careersRouter);
router.use(extractRouter);
router.use(historyRouter);

export default router;
