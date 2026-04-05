import { Router, type IRouter } from "express";
import healthRouter from "./health";
import alunosRouter from "./alunos";
import treinosRouter from "./treinos";

const router: IRouter = Router();

router.use(healthRouter);
router.use(alunosRouter);
router.use(treinosRouter);

export default router;
