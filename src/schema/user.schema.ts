import z from "zod";

export const userSignupSchema = z.object({
    userName: z.string().min(3).max(100),
    email: z.string().email().max(100),
    password: z.string().min(6).max(100)
});

export const userLoingSchema = z.object({
    email: z.string().email().max(100),
    password: z.string().min(6).max(100)
});

export const userForgotPasswordSchema = z.object({
    oldPassword: z.string().min(6).max(100),
    newPassword: z.string().min(6).max(100)
});

export const emailSchema = z.object({
    email: z.string().email().max(100)
});

export const passwordSchema = z.object({
    password: z.string().min(6).max(100)
});

export type userSignupInfer = z.infer<typeof userSignupSchema>;