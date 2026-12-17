import Task from "../../../models/Tasks"
import { connectDB } from "../../lib/mongodb"

export async function GET(req: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(req.url)

    const status = searchParams.get("status")
    const priority = searchParams.get("priority")

    const filter: Record<string, string> = {}

    if (status) filter.status = status
    if (priority) filter.priority = priority

    const tasks = await Task.find(filter)

    return Response.json(tasks)
  } catch (err) {
    return Response.json(
      {
        message: `Failed to create task: ${err}`,
      },
      { status: 500 },
    )
  }
}

export async function POST(req: Request) {
  try {
    await connectDB()

    const { title, description, status, priority } = await req.json()

    const task = await Task.create({
      title,
      description,
      priority,
      status,
    })

    return Response.json(task, { status: 201 })
  } catch (err) {
    return Response.json(
      {
        message: `Failed to create task: ${err}`,
      },
      { status: 500 },
    )
  }
}
