"use client"
import { useEffect } from "react"
import { PRIORITY, STATUS, Task } from "../lib/helper"
import { Pagination } from "./Pagination"

export const TaskList = ({
  loading,
  fetchTasks,
  search,
  setSearch,
  filteredTasks,
  setDebouncedSearch,
  status,
  setStatus,
  priority,
  setPriority,
  page,
  setPage,
  limit,
  setLimit,
  totalPages,
}: {
  loading: boolean
  search: string
  filteredTasks: Task[]
  setSearch: React.Dispatch<React.SetStateAction<string>>
  status: string
  setStatus: React.Dispatch<React.SetStateAction<string>>
  priority: string
  setPriority: React.Dispatch<React.SetStateAction<string>>
  setDebouncedSearch: React.Dispatch<React.SetStateAction<string>>
  page: number
  setPage: React.Dispatch<React.SetStateAction<number>>
  limit: number
  totalPages: number
  setLimit: React.Dispatch<React.SetStateAction<number>>
  fetchTasks: () => void
}) => {
  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ status }),
      })

      const data = await res.json()

      if (!res.ok) {
        console.error(data.message)
        return
      }

      await fetchTasks()
    } catch (err) {
      console.error("Failed to update status", err)
    }
  }

  async function deleteTask(id: string) {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      })

      const data = await res.json()

      if (!res.ok) {
        console.error(data.message)
        return
      }

      await fetchTasks()
    } catch (err) {
      return console.error("Failed to delete task", err)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 500)

    return () => clearTimeout(timer)
  }, [search, setDebouncedSearch])

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <h3>Tasks List</h3>

      {/* Filter */}
      <div className="flex">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value={""}>All</option>
          {STATUS.map((status, i) => (
            <option value={status} key={i}>
              {status}
            </option>
          ))}
        </select>

        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value={""}>All</option>
          {PRIORITY.map((priority, i) => (
            <option value={priority} key={i}>
              {priority}
            </option>
          ))}
        </select>

        <input
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* List */}
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? (
          "Loading..."
        ) : filteredTasks.length === 0 ? (
          <p>No task found</p>
        ) : (
          filteredTasks.map((task) => (
            <li className="border-2 border-neutral-300 p-2 my-2" key={task._id}>
              <div className="flex justify-between">
                <p>{task.title}</p>
                <button onClick={() => deleteTask(task._id)}>Del</button>
              </div>
              <p>{task.description ? task.description : ""}</p>
              <div className="flex justify-between">
                <p>Status: {task.status}</p>
                {task.status === "TODO" && (
                  <button onClick={() => updateStatus(task._id, "IN_PROGRESS")}>
                    Mark as in progress
                  </button>
                )}
                {task.status === "IN_PROGRESS" && (
                  <button onClick={() => updateStatus(task._id, "DONE")}>
                    Mark as done
                  </button>
                )}
              </div>
              <p>Priority: {task.priority}</p>
            </li>
          ))
        )}
      </ol>

      <p>
        Total Tasks:{" "}
        {filteredTasks.length > 0 ? filteredTasks.length : "No task found"}
      </p>

      <Pagination
        page={page}
        setPage={setPage}
        totalPages={totalPages}
        limit={limit}
        setLimit={setLimit}
      />
    </div>
  )
}
