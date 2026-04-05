import { Router, type IRouter } from "express";
import healthRouter from "./health";
import perfisRouter from "./perfis";

const router: IRouter = Router();

router.use(healthRouter);
router.use(perfisRouter);

export default router;
