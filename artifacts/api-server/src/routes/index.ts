import { Router, type IRouter } from "express";
import healthRouter from "./health";
import alunosRouter from "./alunos";
import treinosRouter from "./treinos";
import iaRouter from "./ia";

const router: IRouter = Router();

router.use(healthRouter);
router.use(alunosRouter);
router.use(treinosRouter);
router.use(iaRouter);

export default router;
