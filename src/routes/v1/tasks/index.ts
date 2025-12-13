import { Request, Response } from "express-serve-static-core";

export function getTaskList(req: Request, res: Response) {
  res.send("getTaskList");
}

export function createTask(req: Request, res: Response) {
  res.send("createTask");
}

export function getTaskDetails(req: Request, res: Response) {
  res.send("getTaskDetails");
}

export function updateTask(req: Request, res: Response) {
  res.send("updateTask");
}

export function deleteTask(req: Request, res: Response) {
  res.send("deleteTask");
}
