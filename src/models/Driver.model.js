import mongoose from "mongoose";
const driverSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    catInfo: {
        type: String,
        trim: true,
        default: ""
    },
    licenseNumber: {
        type: String,
        trim: true,
        default: ""
    },
    isAvaillabel: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })
const DriverModel = mongoose.model("Driver", driverSchema)
export default DriverModel