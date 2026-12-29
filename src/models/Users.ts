import mongoose, { Schema } from "mongoose"

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      required: true,
    },
  },
  { timestamps: true },
)

const User = mongoose.models.User || mongoose.model("User", UserSchema)

export default User
