import { Request, Response } from "express";
import * as z from "zod/mini";
import { dbClient } from "../../../database/client";
import { User } from "../../../database/entities/user";
import { logger } from "../../../logger";
import { getNewAuthTokenForUser, getUserIdFromRequestHeader, hashPassword, verifyPassword } from "../../../utils";
import type { userLoginRequestDataSchema, userRegistrationRequestDataSchema } from "./schema";

const userRepository = dbClient.getRepository(User);

export async function getUserInfo(req: Request, res: Response) {
  try {
    const userId = getUserIdFromRequestHeader(req);

    const existingUser = await userRepository.findOne({
      where: {
        id: userId,
      },
      select: {
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!existingUser) return res.status(404).json({ message: "User not found!" });

    return res.json({ ...existingUser, id: userId });
  } catch (err) {
    logger.error(err, `getUserInfo:`);
    return res.sendStatus(500);
  }
}

export async function loginUser(
  req: Request<unknown, unknown, z.infer<typeof userLoginRequestDataSchema>>,
  res: Response<{ message: string } | null>
) {
  try {
    const existingUser = await userRepository.findOne({
      where: {
        email: req.body.email,
      },
      select: {
        id: true,
        firstName: true,
        password: true,
      },
    });

    if (!existingUser) return res.status(404).json({ message: "User not found!" });

    const isPasswordValid = await verifyPassword(req.body.password, existingUser.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password!" });
    }

    const authToken = getNewAuthTokenForUser({
      firstName: existingUser.firstName,
      id: existingUser.id,
    });

    return res.setHeader("Authorization", authToken).sendStatus(200);
  } catch (err) {
    logger.error(err, `loginUser:`);
    return res.sendStatus(500);
  }
}

export async function registerUser(
  req: Request<unknown, unknown, z.infer<typeof userRegistrationRequestDataSchema>>,
  res: Response
) {
  try {
    const emailAlreadyRegistered = await userRepository.findOne({
      where: {
        email: req.body.email,
      },
      select: {
        id: true,
      },
    });

    if (emailAlreadyRegistered) {
      return res.status(400).json({ message: "Already registered, please login!" });
    }

    const hashedPassword = await hashPassword(req.body.password);

    const savedUser = await userRepository.save({
      ...req.body,
      password: hashedPassword,
    });

    const authToken = getNewAuthTokenForUser({
      firstName: savedUser.firstName,
      id: savedUser.id,
    });

    return res.setHeader("Authorization", authToken).sendStatus(200);
  } catch (err) {
    logger.error(err, `registerUser:`);
    return res.sendStatus(500);
  }
}
