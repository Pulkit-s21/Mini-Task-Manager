"use client"

import { useState } from "react"

export const CreateTask = ({
  loading,
  setLoading,
  fetchTasks,
}: {
  loading: boolean
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
  fetchTasks: () => void
}) => {
  const [taskData, setTaskData] = useState({
    title: "",
    description: "",
  })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    try {
      e.preventDefault()
      setLoading(true)

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: taskData.title,
          description: taskData.description,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        console.error(data.message)
        return
      }

      fetchTasks()

      setTaskData({
        title: "",
        description: "",
      })
    } catch (err) {
      console.error("Failed to create task", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="flex flex-col gap-2 items-start" onSubmit={handleSubmit}>
      <div className="flex flex-col">
        <label htmlFor="title">Title</label>
        <input
          type="text"
          name="title"
          placeholder="Enter Title"
          className="border border-gray-400 p-1"
          autoComplete="off"
          required
          value={taskData.title}
          onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
        />
      </div>
      <div className="flex flex-col">
        <label htmlFor="description">Description</label>
        <input
          type="text"
          name="description"
          placeholder="Enter description"
          autoComplete="off"
          className="border border-gray-400 p-1"
          value={taskData.description}
          onChange={(e) =>
            setTaskData({ ...taskData, description: e.target.value })
          }
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Creating task..." : "Create task"}
      </button>
    </form>
  )
}
