"use client"

import { useCallback, useEffect, useState } from "react"
import { Task } from "../lib/helper"
import { CreateTask } from "./CreateTask"
import { TaskList } from "./TaskList"

export const TaskManager = ({ tasks }: { tasks: Task[] }) => {
  const [loading, setLoading] = useState(false)
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [search, setSearch] = useState("")
  const [filteredTasks, setFilteredTasks] = useState(tasks)
  const [status, setStatus] = useState("")
  const [priority, setPriority] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [totalPages, setTotalPages] = useState(0)

  const fetchTasks = useCallback(async () => {
    const controller = new AbortController()

    try {
      setLoading(true)
      const params = new URLSearchParams()

      if (status) params.set("status", status)
      if (priority) params.set("priority", priority)
      if (debouncedSearch) params.set("search", debouncedSearch)
      if (limit) params.set("limit", String(limit))
      if (page) params.set("page", String(page))

      const query = params.toString()
      const url = query ? `/api/tasks?${query}` : "/api/tasks"

      const res = await fetch(url, { signal: controller.signal })
      const data = await res.json()

      if (!res.ok) {
        console.error(data.message)
        return
      }

      setFilteredTasks(data.tasks)
      setTotalPages(data.totalPages)
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return
      }

      console.error("Failed to fetch tasks", err)
    } finally {
      setLoading(false)
    }

    return () => {
      controller.abort()
    }
  }, [priority, status, debouncedSearch, limit, page])

  useEffect(() => {
    setPage(1)
  }, [limit, status, priority, debouncedSearch])

  return (
    <div className="flex flex-col gap-4">
      <CreateTask
        loading={loading}
        setLoading={setLoading}
        fetchTasks={fetchTasks}
      />

      <TaskList
        loading={loading}
        fetchTasks={fetchTasks}
        search={search}
        setSearch={setSearch}
        filteredTasks={filteredTasks}
        setDebouncedSearch={setDebouncedSearch}
        status={status}
        setStatus={setStatus}
        priority={priority}
        setPriority={setPriority}
        page={page}
        setPage={setPage}
        limit={limit}
        setLimit={setLimit}
        totalPages={totalPages}
      />
    </div>
  )
}
