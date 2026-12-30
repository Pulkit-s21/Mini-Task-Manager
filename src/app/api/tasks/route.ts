import mongoose from "mongoose"
import Task from "@/models/Tasks"
import User from "@/models/Users"
import { handleApiError } from "../../lib/handleApiError"
import { connectDB } from "../../lib/mongodb"
import { createTaskSchema } from "../../lib/validations/task"
import { revalidatePath } from "next/cache"
import { getCurrentUserId } from "../../lib/auth"

export async function GET(req: Request) {
  try {
    await connectDB()

    const userId = await getCurrentUserId()

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 })
    }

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

    if (!mongoose.isValidObjectId(userId)) {
      return Response.json({ message: "Invalid user id" }, { status: 500 })
    }

    filter.userId = userId

    const tasks = await Task.find(filter)
      .select("title description createdAt status priority userId") // inclusive projection
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", "name email")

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

    const userId = await getCurrentUserId()

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 })
    }

    const taskData = body

    const validation = createTaskSchema.safeParse(taskData)

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid task data",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      )
    }

    if (!mongoose.isValidObjectId(userId)) {
      return Response.json({ message: "Invalid user ID" }, { status: 400 })
    }

    const userExists = await User.exists({ _id: userId })

    if (!userExists) {
      return Response.json({ message: "User not found" }, { status: 404 })
    }

    const task = await Task.create({ ...validation.data, userId })
    revalidatePath("/")

    return Response.json(task, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
