"use cache"

import Task from "../models/Tasks"
import { connectDB } from "./lib/mongodb"
import { TaskManager } from "./components/TaskManager"

export default async function Home() {
  await connectDB()

  const tasks = await Task.find().lean()

  const serializedTasks = tasks.map((task) => ({
    ...task,
    _id: task._id.toString(),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  }))

  return <TaskManager tasks={serializedTasks} />
}
