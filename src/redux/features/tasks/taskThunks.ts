import { createAsyncThunk } from "@reduxjs/toolkit"

export const fetchTasks = createAsyncThunk("tasks/fetchTasks", async () => {
  const res = await fetch("/api/tasks")

  if (!res.ok) throw new Error("Failed to fetch tasks")
  const data = await res.json()

  return data.tasks
})
