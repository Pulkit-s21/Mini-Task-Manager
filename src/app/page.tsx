"use cache"

import { connectDB } from "./lib/mongodb"
import { TaskList } from "./components/TaskList"
import Task from "../models/Tasks"
import { CreateTask } from "./components/CreateTask"

export default async function Home() {
  await connectDB()

  const tasks = await Task.find().lean()

  const serializatedTasks = tasks.map((task) => ({
    ...task,
    _id: task._id.toString(),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  }))

  return (
    <div>
      <CreateTask />
      <TaskList tasks={serializatedTasks} />
    </div>
  )
}
