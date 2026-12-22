import Task from "../../../../../models/Tasks"
import { handleApiError } from "../../../../lib/handleApiError"
import { connectDB } from "../../../../lib/mongodb"

export async function PATCH(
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

    const updatedTask = await Task.findByIdAndUpdate(
      id,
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
    handleApiError(err)
    return Response.json(`Internal Server Error`, { status: 500 })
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

    const task = await Task.findByIdAndDelete(id, {
      $pull: { tags: body.tag.trim() },
    })

    if (!task)
      return Response.json(
        { message: "Failed to update task" },
        { status: 404 },
      )

    return Response.json({ task }, { status: 200 })
  } catch (err) {
    handleApiError(err)
    return Response.json(`Internal Server Error`, { status: 500 })
  }
}
