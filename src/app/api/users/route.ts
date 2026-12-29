import User from "../../../models/Users"
import { handleApiError } from "../../lib/handleApiError"
import { connectDB } from "../../lib/mongodb"
import { userSchema } from "../../lib/validations/task"

export async function POST(req: Request) {
  try {
    await connectDB()

    const body = await req.json()

    const validation = userSchema.safeParse(body)

    if (!validation.success) {
      return Response.json({ message: "Invalid user data" }, { status: 500 })
    }

    const user = await User.create({
      name: validation.data.name,
      email: validation.data.email,
    })

    return Response.json(
      {
        message: "User created",
        user,
      },
      { status: 201 },
    )
  } catch (err) {
    return handleApiError(err)
  }
}
