import z from "zod"

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
})

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  })

export const bulkUpdatePrioritySchema = z.object({
  ids: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID"))
    .min(1, "Atleast one id is required"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
})

export const upsertTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
})

export const userSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email().min(1, "Email is required"),
  password: z.string().min(8, "Minimum 8 characters are required"),
})

export const loginSchema = z.object({
  email: z.email().min(1, "Email is required"),
  password: z.string().min(8, "Minimum 8 characters are required"),
})
