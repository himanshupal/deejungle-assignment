import * as z from "zod/mini";

export const userRegistrationRequestDataSchema = z.strictObject({
  firstName: z.string().check(z.maxLength(100)),
  lastName: z.optional(z.string().check(z.maxLength(100))),
  password: z.string().check(z.minLength(7)),
  email: z.email(),
});

type x = z.infer<typeof userRegistrationRequestDataSchema>;

export const userLoginRequestDataSchema = z.strictObject({
  password: z.string().check(z.minLength(7)),
  email: z.email(),
});
