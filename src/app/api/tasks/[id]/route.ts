import mongoose from "mongoose"
import Task from "@/models/Tasks"
import { connectDB } from "../../../lib/mongodb"
import { updateTaskSchema } from "../../../lib/validations/task"
import { handleApiError } from "../../../lib/handleApiError"
import { revalidatePath } from "next/cache"
import { getCurrentUserId } from "../../../lib/auth"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB()

    const userId = await getCurrentUserId()

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const body = await req.json()

    const taskData = body

    if (!mongoose.isValidObjectId(userId)) {
      return Response.json({ message: "Invalid User id" }, { status: 400 })
    }

    const validation = updateTaskSchema.safeParse(taskData)

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid task data",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      )
    }

    const task = await Task.findOneAndUpdate(
      { _id: id, userId },
      validation.data,
      {
        new: true,
        runValidators: true,
      },
    )

    if (!task)
      return Response.json({ message: "Task not found" }, { status: 404 })

    revalidatePath("/")

    return Response.json(task, { status: 200 })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB()

    const userId = await getCurrentUserId()

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    if (!mongoose.isValidObjectId(userId)) {
      return Response.json({ message: "Invalid User id" }, { status: 400 })
    }

    const task = await Task.findOneAndDelete({ _id: id, userId })

    if (!task)
      return Response.json({ message: "Task not found" }, { status: 404 })

    revalidatePath("/")

    return Response.json({ message: "Task deleted" }, { status: 200 })
  } catch (err) {
    return handleApiError(err)
  }
}
