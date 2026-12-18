"use client"

type Task = {
  _id: string
  title: string
  description?: string
  status: string
  priority: string
}

export const TaskList = ({ tasks }: { tasks: Task[] }) => {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <h3>Tasks List</h3>
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tasks.length === 0 ? (
          <p>No task found</p>
        ) : (
          tasks.map((task) => (
            <li className="border-2 border-neutral-300 p-2 my-2" key={task._id}>
              <p>{task.title}</p>
              <p>{task.description ? task.description : ""}</p>
              <p>Status: {task.status}</p>
              <p>Priority: {task.priority}</p>
            </li>
          ))
        )}
      </ol>
      <p>Total Tasks: {tasks.length}</p>
    </div>
  )
}
