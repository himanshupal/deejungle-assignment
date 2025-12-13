import { Router } from "express";
import { getUserInfo, loginUser, registerUser } from ".";
import { isAuthenticatedUser } from "../../../middleware/authentication";
import { validateRequestBodyAgainstSchema } from "../../../middleware/validation";
import { userLoginRequestDataSchema, userRegistrationRequestDataSchema } from "./schema";

const usersRouter = Router();

usersRouter.get("/", isAuthenticatedUser, getUserInfo);
usersRouter.post("/login", validateRequestBodyAgainstSchema(userLoginRequestDataSchema), loginUser);
usersRouter.post("/register", validateRequestBodyAgainstSchema(userRegistrationRequestDataSchema), registerUser);

export default usersRouter;
