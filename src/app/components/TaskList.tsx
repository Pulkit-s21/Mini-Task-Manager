"use client"

import { useEffect, useState } from "react"
import { PRIORITY, STATUS, Task } from "../lib/helper"
import { Pagination } from "./Pagination"
import {
  clearPageSelection,
  clearSelection,
  selectTask,
  unselectTask,
} from "@/redux/features/tasks/taskSlice"
import { useAppDispatch, useAppSelector } from "@/redux/hooks"
import { fetchTasks } from "../../redux/features/tasks/taskThunks"

export const TaskList = ({
  loading,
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
}) => {
  const dispatch = useAppDispatch()
  const selectedTasks = useAppSelector((state) => state.task.selectedTasks)

  const [bulkPriority, setBulkPriority] = useState("")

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

      fetchTasks()
    } catch (err) {
      console.error("Failed to update status", err)
    }
  }

  async function handleBulkUpdate(ids: string[], priority: string) {
    try {
      const res = await fetch(`/api/tasks/bulk`, {
        method: "PATCH",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ ids, priority }),
      })

      const data = await res.json()

      if (!res.ok) {
        console.error(data.message)
        return
      }

      fetchTasks()

      dispatch(clearSelection())
      setBulkPriority("")
    } catch (err) {
      console.error("Failed to bulk update", err)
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
    dispatch(fetchTasks())
  }, [dispatch])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 500)

    return () => clearTimeout(timer)
  }, [search, setDebouncedSearch])

  return (
    <div className="flex flex-col flex-1 gap-2 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <h1 className="text-xl">Tasks List</h1>

      {/* Filter */}
      <div className="flex gap-4">
        <div className="flex gap-2">
          <label htmlFor="">Select All</label>
          <input
            type="checkbox"
            checked={
              filteredTasks.length > 0 &&
              filteredTasks.every((task) => selectedTasks.includes(task._id))
            }
            onChange={(e) => {
              if (e.target.checked) {
                filteredTasks.forEach((task) => {
                  dispatch(selectTask(task._id))
                })
              } else {
                dispatch(
                  clearPageSelection(filteredTasks.map((task) => task._id)),
                )
              }
            }}
            // onClick={(e) =>
            //   setSelectedTasks(
            //     e.target.checked ? filteredTasks.map((task) => task._id) : [],
            //   )
            // }
          />
        </div>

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
          className="border border-gray-200 px-2"
        />
      </div>

      {selectedTasks.length > 0 && (
        <div>
          <label>Bulk Update Priority: </label>

          <select
            value={bulkPriority}
            onChange={(e) => setBulkPriority(e.target.value)}
          >
            <option value={""}>All</option>
            {PRIORITY.map((priority, i) => (
              <option value={priority} key={i}>
                {priority}
              </option>
            ))}
          </select>

          <button
            disabled={!bulkPriority}
            onClick={() => handleBulkUpdate(selectedTasks, bulkPriority)}
          >
            Update
          </button>
        </div>
      )}

      {/* List */}
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? (
          "Loading..."
        ) : filteredTasks.length === 0 ? (
          <p>No task found</p>
        ) : (
          filteredTasks.map((task) => (
            <li className="border-2 border-neutral-300 p-2 my-2" key={task._id}>
              <input
                type="checkbox"
                checked={selectedTasks.includes(task._id)}
                onChange={() => {
                  if (selectedTasks.includes(task._id)) {
                    dispatch(unselectTask(task._id))
                  } else {
                    dispatch(selectTask(task._id))
                  }
                }}
                // onChange={() =>
                //   setSelectedTasks((prev) =>
                //     prev.includes(task._id)
                //       ? prev.filter((id) => id !== task._id)
                //       : [...prev, task._id],
                //   )
                // }
              />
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
        {filteredTasks.length > 0 ? filteredTasks.length : "No task found"}{" "}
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
