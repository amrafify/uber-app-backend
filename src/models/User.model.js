import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
    },
    role: {
        type: String,
        enum: ["user", "driver"],
        default: "user"
    },
    refreshTokenHash: { type: String, select: false }
}, { timestamps: true })
const UserModel = mongoose.model("User", userSchema)
export default UserModel