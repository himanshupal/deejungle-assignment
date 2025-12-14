import { Request, Response } from "express";
import type z from "zod";
import { dbClient } from "../../../database/client";
import { Task } from "../../../database/entities/task";
import { getUserIdFromRequestHeader } from "../../../utils";
import { taskCreationRequestPayload, type taskUpdateRequestPayload } from "./schema";
import { logger } from "../../../logger";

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
        status: true,
        dueDate: true,
        createdAt: true,
      },
      order: {
        createdAt: "asc",
      },
    });

    return res.json(userTasks);
  } catch (err) {
    logger.error(err, `getTaskList:`);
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
    logger.error(err, `createTask:`);
    return res.sendStatus(500);
  }
}

export async function getTaskDetails(req: Request<{ id: string }>, res: Response) {
  try {
    const taskDetails = await getExistingTask(req.params.id, req, false);
    if (!taskDetails) return res.status(404).json({ message: "Task not found!" });

    return res.json(removePrivateFields(taskDetails));
  } catch (err) {
    logger.error(err, `getTaskDetails:`);
    return res.sendStatus(500);
  }
}

export async function updateTask(
  req: Request<{ id: string }, unknown, z.infer<typeof taskUpdateRequestPayload>>,
  res: Response
) {
  try {
    const taskExists = await getExistingTask(req.params.id, req);
    if (!taskExists) return res.status(404).json({ message: "Task not found!" });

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
    logger.error(err, `updateTask:`);
    return res.sendStatus(500);
  }
}

export async function deleteTask(req: Request<{ id: string }>, res: Response) {
  try {
    const taskExists = await getExistingTask(req.params.id, req);
    if (!taskExists) return res.status(404).json({ message: "Task not found!" });

    await taskRepository.softDelete({
      id: req.params.id,
      owner: {
        id: getUserIdFromRequestHeader(req),
      },
    });

    return res.sendStatus(200);
  } catch (err) {
    logger.error(err, `deleteTask:`);
    return res.sendStatus(500);
  }
}

async function getExistingTask(
  id: Task["id"],
  req: Parameters<typeof getUserIdFromRequestHeader>[0],
  existenceCheck = true
) {
  const select = existenceCheck ? { id: true } : undefined;

  return await taskRepository.findOne({
    where: {
      id,
      owner: {
        id: getUserIdFromRequestHeader(req),
      },
    },
    select,
  });
}

function removePrivateFields(task: Task): Partial<Task> {
  const updatedTaskEntity: Partial<Task> = { ...task };

  delete updatedTaskEntity.owner;
  delete updatedTaskEntity.deletedAt;

  return updatedTaskEntity;
}
