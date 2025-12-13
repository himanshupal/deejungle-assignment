import { Router } from "express";
import { getUserInfo, registerUser } from ".";

const usersRouter = Router();

usersRouter.get("/", getUserInfo);
usersRouter.post("/", registerUser);

export default usersRouter;
