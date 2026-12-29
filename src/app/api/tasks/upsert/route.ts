import Task from "@/models/Tasks"
import { handleApiError } from "../../../lib/handleApiError"
import { connectDB } from "../../../lib/mongodb"
import { upsertTaskSchema } from "../../../lib/validations/task"

export async function PATCH(req: Request) {
  try {
    await connectDB()

    const body = await req.json()

    const validation = upsertTaskSchema.safeParse(body)

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid task data",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      )
    }

    const update: Record<string, unknown> = {
      $setOnInsert: { status: "TODO" },
    }

    if (validation.data.priority) {
      update.$set = { priority: validation.data.priority }
    }

    const result = await Task.updateOne(
      {
        title: validation.data.title,
      },
      update,
      { upsert: true },
    )

    return Response.json(
      {
        message: "Upsert task successfully",
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        upsertedCount: result.upsertedCount,
      },
      { status: 200 },
    )
  } catch (err) {
    return handleApiError(err)
  }
}
