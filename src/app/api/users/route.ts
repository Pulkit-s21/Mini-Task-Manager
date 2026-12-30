import bcrypt from "bcryptjs"
import User from "../../../models/Users"
import { handleApiError } from "../../lib/handleApiError"
import { connectDB } from "../../lib/mongodb"
import { userSchema } from "../../lib/validations/task"
import { SALT_ROUNDS } from "../../lib/helper"

export async function POST(req: Request) {
  try {
    await connectDB()

    const body = await req.json()

    const validation = userSchema.safeParse(body)

    if (!validation.success) {
      return Response.json({ message: "Invalid user data" }, { status: 500 })
    }

    const hashedPswrd = await bcrypt.hash(validation.data.password, SALT_ROUNDS)

    if (!hashedPswrd)
      return Response.json(
        { message: "Failed to hash the password" },
        { status: 400 },
      )

    const user = await User.create({
      name: validation.data.name,
      email: validation.data.email,
      password: hashedPswrd,
    })

    const userObject = user.toObject()

    delete userObject.password

    return Response.json(
      {
        message: "User created",
        userObject,
      },
      { status: 201 },
    )
  } catch (err) {
    return handleApiError(err)
  }
}
