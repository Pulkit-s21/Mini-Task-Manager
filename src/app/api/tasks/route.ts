import Task from "../../../models/Tasks"
import { handleApiError } from "../../lib/handleApiError"
import { connectDB } from "../../lib/mongodb"
import { createTaskSchema } from "../../lib/validations/task"
import { revalidatePath } from "next/cache"

export async function GET(req: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(req.url)

    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const search = searchParams.get("search")
    const page = Number(searchParams.get("page") || 1)
    const limit = Number(searchParams.get("limit") || 10)
    const skip = (page - 1) * limit

    const filter: Record<string, unknown> = {}

    if (status) filter.status = status
    if (priority) filter.priority = priority
    if (search)
      filter.title = {
        $regex: search,
        $options: "i",
      }

    const tasks = await Task.find(filter)
      .select("title description createdAt status priority") // inclusive projection
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const TOTAL_TASKS = await Task.countDocuments(filter)
    const TOTAL_PAGES = Math.ceil(TOTAL_TASKS / limit)

    return Response.json({
      tasks,
      page,
      limit,
      totalTasks: TOTAL_TASKS,
      totalPages: TOTAL_PAGES,
    })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: Request) {
  try {
    await connectDB()

    const body = await req.json()

    const validation = createTaskSchema.safeParse(body)

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid task data",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      )
    }

    const task = await Task.create(validation.data)
    revalidatePath("/")

    return Response.json(task, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
