import { z } from "zod";

export const signUpSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.email("Enter a valid email.").trim().min(1, "Email is required."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/^\S+$/, "Password must not contain spaces."),
});

export type signUpFormValues = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.email("Enter a valid email.").trim().min(1, "Email is required."),
  password: z
    .string()
    .min(8, "Password is required .")
    .regex(/^\S+$/, "Password must not contain spaces."),
});

export type signInFormValues = z.infer<typeof signInSchema>;

export const codeSchema = z.object({
  code: z
    .string()
    .min(1, "Enter the verification code.")
    .regex(/^\S+$/, "Password must not contain spaces."),
});

export type codeFormValues = z.infer<typeof codeSchema>;
