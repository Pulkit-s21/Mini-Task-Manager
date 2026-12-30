import { revalidatePath } from "next/cache"
import Task from "@/models/Tasks"
import { handleApiError } from "../../../lib/handleApiError"
import { connectDB } from "../../../lib/mongodb"
import { bulkUpdatePrioritySchema } from "../../../lib/validations/task"
import { getCurrentUserId } from "../../../lib/auth"

export async function PATCH(req: Request) {
  try {
    await connectDB()

    const userId = await getCurrentUserId()

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()

    const validation = bulkUpdatePrioritySchema.safeParse(body)

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid task data",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      )
    }

    const operations = validation.data.ids.map((id) => ({
      updateOne: {
        filter: { _id: id, userId },
        update: { $set: { priority: validation.data.priority } },
      },
    }))

    const result = await Task.bulkWrite(operations)

    revalidatePath("/")

    return Response.json(
      {
        message: "Bulk write successfully completed",
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
      },
      { status: 200 },
    )
  } catch (err) {
    return handleApiError(err)
  }
}
