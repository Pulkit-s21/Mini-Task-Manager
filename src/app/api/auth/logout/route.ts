import { cookies } from "next/headers"
import { handleApiError } from "../../../lib/handleApiError"

export async function POST() {
  try {
    const cookieStore = await cookies()

    cookieStore.delete("token")

    return Response.json(
      { message: "Logged out successfully" },
      { status: 200 },
    )
  } catch (err) {
    return handleApiError(err)
  }
}
