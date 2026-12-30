import bcrypt from "bcryptjs"
import User from "@/models/Users"
import { handleApiError } from "../../../lib/handleApiError"
import { connectDB } from "../../../lib/mongodb"
import { loginSchema } from "../../../lib/validations/task"
import { createToken } from "../../../lib/auth"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  try {
    await connectDB()

    const body = await req.json()

    const validation = loginSchema.safeParse(body)

    if (!validation.success)
      return Response.json({ message: "Invalid user data" }, { status: 400 })

    const user = await User.findOne({ email: validation.data.email }).select(
      "+password",
    )

    if (!user)
      return Response.json(
        { message: "Invalid email or password" }, // prevents revealing if email has an account
        { status: 401 },
      )

    const isValid = await bcrypt.compare(
      validation.data.password,
      user.password,
    )

    if (!isValid)
      return Response.json(
        { message: "Invalid email or password" },
        { status: 401 },
      )

    const token = await createToken(user._id.toString())
    const cookieStore = await cookies()

    cookieStore.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return Response.json({ message: "Login successful" }, { status: 200 })
  } catch (err) {
    return handleApiError(err)
  }
}
