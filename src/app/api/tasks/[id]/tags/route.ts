import Task from "@/models/Tasks"
import { handleApiError } from "../../../../lib/handleApiError"
import { connectDB } from "../../../../lib/mongodb"
import { getCurrentUserId } from "../../../../lib/auth"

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

    if (typeof body.tag !== "string" || !body.tag.trim()) {
      return Response.json({ message: "Tag must be a string" }, { status: 400 })
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId },
      { $addToSet: { tags: body.tag.trim() } },
      { new: true, runValidators: true },
    )

    if (!updatedTask)
      return Response.json(
        { message: "Failed to update task" },
        { status: 404 },
      )

    return Response.json({ task: updatedTask }, { status: 200 })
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
    const body = await req.json()

    if (typeof body.tag !== "string" || !body.tag.trim()) {
      return Response.json({ message: "Tag must be a string" }, { status: 400 })
    }

    const task = await Task.findByIdAndUpdate(
      id,
      {
        $pull: { tags: body.tag.trim() },
      },
      { new: true, runValidators: true },
    )

    if (!task)
      return Response.json(
        { message: "Failed to update task" },
        { status: 404 },
      )

    return Response.json({ task }, { status: 200 })
  } catch (err) {
    return handleApiError(err)
  }
}
