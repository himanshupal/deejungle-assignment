import { Request, Response } from "express";
import type z from "zod";
import { dbClient } from "../../../database/client";
import { Task } from "../../../database/entities/task";
import { getUserIdFromRequestHeader } from "../../../utils";
import { taskCreationRequestPayload, type taskUpdateRequestPayload } from "./schema";

const taskRepository = dbClient.getRepository(Task);

export async function getTaskList(req: Request, res: Response) {
  try {
    const userTasks = await taskRepository.find({
      where: {
        owner: {
          id: getUserIdFromRequestHeader(req),
        },
      },
      select: {
        id: true,
        title: true,
        dueDate: true,
        createdAt: true,
      },
      order: {
        createdAt: "asc",
      },
    });

    return res.json(userTasks);
  } catch (err) {
    console.error(`getTaskList:`, err);
    return res.sendStatus(500);
  }
}

export async function createTask(
  req: Request<unknown, unknown, z.infer<typeof taskCreationRequestPayload>>,
  res: Response
) {
  try {
    const newTask = await taskRepository.save({
      ...req.body,
      owner: {
        id: getUserIdFromRequestHeader(req),
      },
    });

    return res.json(removePrivateFields(newTask));
  } catch (err) {
    console.error(`createTask:`, err);
    return res.sendStatus(500);
  }
}

export async function getTaskDetails(req: Request<{ id: string }>, res: Response) {
  try {
    const taskDetails = await taskRepository.findOne({
      where: {
        id: req.params.id,
        owner: {
          id: getUserIdFromRequestHeader(req),
        },
      },
    });

    if (!taskDetails) return res.sendStatus(404);

    return res.json(removePrivateFields(taskDetails));
  } catch (err) {
    console.error(`getTaskDetails:`, err);
    return res.sendStatus(500);
  }
}

export async function updateTask(
  req: Request<{ id: string }, unknown, z.infer<typeof taskUpdateRequestPayload>>,
  res: Response
) {
  try {
    await taskRepository.update(
      {
        id: req.params.id,
        owner: {
          id: getUserIdFromRequestHeader(req),
        },
      },
      req.body
    );

    return res.sendStatus(200);
  } catch (err) {
    console.error(`updateTask:`, err);
    return res.sendStatus(500);
  }
}

export async function deleteTask(req: Request<{ id: string }>, res: Response) {
  try {
    await taskRepository.softDelete({
      id: req.params.id,
      owner: {
        id: getUserIdFromRequestHeader(req),
      },
    });

    return res.sendStatus(200);
  } catch (err) {
    console.error(`deleteTask:`, err);
    return res.sendStatus(500);
  }
}

function removePrivateFields(task: Task): Partial<Task> {
  const updatedTaskEntity: Partial<Task> = { ...task };

  delete updatedTaskEntity.owner;
  delete updatedTaskEntity.deletedAt;

  return updatedTaskEntity;
}
