import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import type { Task } from "@/app/lib/helper"
import { fetchTasks } from "./taskThunks"

type TaskState = {
  selectedTasks: string[]
  tasks: Task[]
  loading: boolean
  error: string | null
}

const initialState: TaskState = {
  selectedTasks: [],
  tasks: [],
  loading: false,
  error: null,
}

export const taskSlice = createSlice({
  name: "task",
  initialState,
  reducers: {
    selectTask: (state, action: PayloadAction<string>) => {
      if (!state.selectedTasks.includes(action.payload)) {
        state.selectedTasks.push(action.payload)
      }
    },

    unselectTask: (state, action: PayloadAction<string>) => {
      state.selectedTasks = state.selectedTasks.filter(
        (id) => id !== action.payload,
      )
    },

    clearSelection: (state) => {
      state.selectedTasks = []
    },

    clearPageSelection: (state, action: PayloadAction<string[]>) => {
      state.selectedTasks = state.selectedTasks.filter(
        (id) => !action.payload.includes(id),
      )
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false
        state.tasks = action.payload
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? "Something went wrong"
      })
  },
})

export const { selectTask, unselectTask, clearSelection, clearPageSelection } =
  taskSlice.actions
export default taskSlice.reducer
