import { connectDB } from "../../../lib/mongodb"
import Task from "../../../../models/Tasks"
import { updateTaskSchema } from "../../../lib/validations/task"
import { handleApiError } from "../../../lib/handleApiError"
import { revalidatePath } from "next/cache"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB()

    const { id } = await params
    const body = await req.json()

    const validation = updateTaskSchema.safeParse(body)

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid task data",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      )
    }

    const task = await Task.findByIdAndUpdate(id, validation.data, {
      new: true,
      runValidators: true,
    })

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

    const { id } = await params
    const task = await Task.findByIdAndDelete(id)

    if (!task)
      return Response.json({ message: "Task not found" }, { status: 404 })

    revalidatePath("/")

    return Response.json({ message: "Task deleted" }, { status: 200 })
  } catch (err) {
    return handleApiError(err)
  }
}
