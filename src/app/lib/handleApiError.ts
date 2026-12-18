import mongoose from "mongoose"

export function handleApiError(err: unknown) {
  console.error(err)

  if (err instanceof mongoose.Error.CastError) {
    return Response.json({ message: "Invalid Id or Value" }, { status: 400 })
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return Response.json({ message: "Validation Failed" }, { status: 400 })
  }

  if (err instanceof mongoose.mongo.MongoServerError && err.code == 11000) {
    return Response.json({ message: "Duplicate key error" }, { status: 400 })
  }

  return Response.json({ message: "Internal server error" }, { status: 500 })
}
