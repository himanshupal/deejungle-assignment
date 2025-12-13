import { Router } from "express";
import { getUserInfo, loginUser, registerUser } from ".";
import { isAuthenticatedUser } from "../../../middleware/authentication";
import { validateRequestDataAgainstSchema } from "../../../middleware/validation";
import { userLoginRequestDataSchema, userRegistrationRequestDataSchema } from "./schema";

const usersRouter = Router();

usersRouter.get("/", isAuthenticatedUser, getUserInfo);
usersRouter.post("/login", validateRequestDataAgainstSchema(userLoginRequestDataSchema), loginUser);
usersRouter.post("/register", validateRequestDataAgainstSchema(userRegistrationRequestDataSchema), registerUser);

export default usersRouter;
