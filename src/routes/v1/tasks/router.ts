import { Router } from "express";
import { createTask, deleteTask, getTaskDetails, getTaskList, updateTask } from ".";
import { isAuthenticatedUser } from "../../../middleware/authentication";
import { validateRequestDataAgainstSchema } from "../../../middleware/validation";
import { existingTaskRequestParams, taskCreationRequestPayload, taskUpdateRequestPayload } from "./schema";

const tasksRouter = Router();

// Get list of existing tasks
tasksRouter.get("/", isAuthenticatedUser, getTaskList);

// Get details of specific task
tasksRouter.get(
  "/:id",
  isAuthenticatedUser,
  validateRequestDataAgainstSchema(existingTaskRequestParams, "params"),
  getTaskDetails
);

// Delete a specific task
tasksRouter.delete(
  "/:id",
  isAuthenticatedUser,
  validateRequestDataAgainstSchema(existingTaskRequestParams, "params"),
  deleteTask
);

// Create a new task
tasksRouter.post("/", isAuthenticatedUser, validateRequestDataAgainstSchema(taskCreationRequestPayload), createTask);

// Update an existing task
tasksRouter.put(
  "/:id",
  isAuthenticatedUser,
  validateRequestDataAgainstSchema(existingTaskRequestParams, "params"),
  validateRequestDataAgainstSchema(taskUpdateRequestPayload),
  updateTask
);

export default tasksRouter;
