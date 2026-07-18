import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import postsRouter from "./posts";
import moviesRouter from "./movies";
import gamesRouter from "./games";
import coursesRouter from "./courses";
import animeRouter from "./anime";
import newsRouter from "./news";
import searchRouter from "./search";
import notificationsRouter from "./notifications";
import chatbotRouter from "./chatbot";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(postsRouter);
router.use(moviesRouter);
router.use(gamesRouter);
router.use(coursesRouter);
router.use(animeRouter);
router.use(newsRouter);
router.use(searchRouter);
router.use(notificationsRouter);
router.use(chatbotRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;
