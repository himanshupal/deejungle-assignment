import * as z from "zod/mini";

export const taskCreationRequestPayload = z.strictObject({
  title: z.string().check(z.maxLength(64)),
  description: z.optional(z.string()),
  dueDate: z.iso.datetime(),
});

export const taskUpdateRequestPayload = z.partial(taskCreationRequestPayload);

export const existingTaskRequestParams = z.strictObject({
  id: z.uuidv4(),
});
