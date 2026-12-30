export type Task = {
  _id: string
  title: string
  description?: string
  status: string
  priority: string
}

export const STATUS = ["TODO", "IN_PROGRESS", "DONE"] as const
export const PRIORITY = ["LOW", "MEDIUM", "HIGH"] as const
export const SALT_ROUNDS = 10 as const
