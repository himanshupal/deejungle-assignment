import { Router } from "express";
import { createTask, deleteTask, getTaskDetails, getTaskList, updateTask } from ".";

const tasksRouter = Router();

tasksRouter.get("/", getTaskList);
tasksRouter.post("/", createTask);
tasksRouter.get("/:id", getTaskDetails);
tasksRouter.put("/:id", updateTask);
tasksRouter.delete("/:id", deleteTask);

export default tasksRouter;
