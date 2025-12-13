import { Router } from "express";
import { createTask, deleteTask, getTaskDetails, getTaskList, updateTask } from ".";
import { isAuthenticatedUser } from "../../../middleware/authentication";

const tasksRouter = Router();

tasksRouter.get("/", isAuthenticatedUser, getTaskList);
tasksRouter.post("/", isAuthenticatedUser, createTask);
tasksRouter.get("/:id", isAuthenticatedUser, getTaskDetails);
tasksRouter.put("/:id", isAuthenticatedUser, updateTask);
tasksRouter.delete("/:id", isAuthenticatedUser, deleteTask);

export default tasksRouter;
