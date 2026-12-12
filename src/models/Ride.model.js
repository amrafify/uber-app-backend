import mongoose from "mongoose";
const rideSchema = new mongoose.Schema({
    passengerid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        default: null
    },
    passengername: {
        type: String,
        default: null
    },
    driverid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    pickuplocation: {
        type: String,
        required: true,
        trim: true
    },
    dropofflocation: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["requested", "accepted", "started", "completed", "cancelled"],
        default: "requested"
    },
    fare: {
        type: Number,
        default: null
    },
    stratedAt: {
        type: Date,
        default: null
    },
    completedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true })
const RideModel = mongoose.model("Ride", rideSchema)
export default RideModel