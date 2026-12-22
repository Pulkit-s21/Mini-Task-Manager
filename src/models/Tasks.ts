import mongoose, { Schema } from "mongoose"

const TaskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "DONE"],
      default: "TODO",
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
)

const Task = mongoose.models.Task || mongoose.model("Task", TaskSchema)

export default Task
