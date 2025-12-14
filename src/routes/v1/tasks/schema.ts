import * as z from "zod/mini";

export const taskCreationRequestPayload = z.strictObject({
  title: z.string().check(z.maxLength(64)),
  description: z.optional(z.string()),
  dueDate: z.iso
    .datetime()
    .check(z.refine((date) => new Date(date) > new Date(), { error: "Due date must be in future" })),
});

export const taskUpdateRequestPayload = z
  .extend(z.partial(taskCreationRequestPayload), {
    status: z.optional(z.int32().check(z.minimum(0), z.maximum(2))),
  })
  .check(
    z.refine((data) => Object.values(data).some((x) => x !== undefined), { error: "At least 1 field must be provided" })
  );

export const existingTaskRequestParams = z.strictObject({
  id: z.uuidv4(),
});
