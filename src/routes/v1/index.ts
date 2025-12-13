import { Router } from "express";
import tasksRoutesV1 from "./tasks/router";
import usersRoutesV1 from "./users/router";

const routesV1 = Router();

routesV1.use("/tasks", tasksRoutesV1);
routesV1.use("/users", usersRoutesV1);

export default routesV1;
