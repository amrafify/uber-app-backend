import DriverModel from "../models/Driver.model.js"
import RideModel from "../models/Ride.model.js"
// create rides
export const createRides = async (req, res, next) => {
    try {
        const { pickuplocation, dropofflocation } = req.body
        const { userName, userId } = req
        if (!pickuplocation || typeof pickuplocation !== "string" || !dropofflocation || typeof dropofflocation !== "string") {
            return res.status(401).json({ message: "something wrong" })
        }
        const ride = new RideModel({
            passengerid: userId,
            passengername: userName,
            pickuplocation: pickuplocation.trim(),
            dropofflocation: dropofflocation.trim(),
            status: "requested"
        })
        await ride.save()
        return res.status(201).json({ message: "ride is created", ride })

    } catch (error) {
        next(error)
    }

}
// get rides
export const getRides = async (req, res, next) => {
    try {
        const { userId } = req
        const Rides = await RideModel.find({
            $or: [
                { passengerid: userId },
                { driverid: userId }
            ]
        }).sort({ createdAt: -1 })
            .populate("passengerid", "name email")
            .populate("driverid", "name email")
        res.status(200).json({ Rides })
    } catch (error) {
        next(error)
    }
}
// get ride
export const getRide = async (req, res, next) => {
    try {
        const { userId } = req
        const ride = await RideModel.findById(req.params.id)
            .populate("passengerid", "name email")
            .populate("driverid", "name email")
        if (!ride) {
            return res.status(404).json({ message: "Ride not found" })
        }
        const isPassenger = ride.passengerid?._id?.toString() === userId // true or false
        const isDriver = ride.driverid?._id?.toString() === userId // true or false
        if (!isPassenger && !isDriver) {
            return res.status(403).json({ message: "Ride not found" })
        }
        return res.status(200).json(ride)
    } catch (error) {
        next(error)
    }
}
// accept Ride
export const acceptRide = async (req, res, next) => {
    try {
        const { userId } = req
        const driver = await DriverModel.findOne({ userId })


        if (!driver) {
            return res.status(400).json({ message: "only driver are accepted" })
        }
        if (!driver.isAvaillabel) {
            return res.status(400).json({ message: "فقط السائقين المتاحين " })
        }
        const ride = await RideModel.findById(req.params.id)
        if (!ride) {
            return res.status(400).json({ message: "ride is not found" })
        }
        if (ride.status !== "requested") {
            return res.status(400).json({ message: "الرحله غير متاحه" })
        }
        if (ride.driverid) {
            return res.status(400).json({ message: "الرحله غير متاحه" })
        }
        ride.status = "accepted"
        ride.driverid = userId
        await ride.save()
        ride.isAvaillabel = false
        await ride.save()
        driver.isAvaillabel = false
        await driver.save()
        const updateRide = await RideModel.findById(ride._id)
            .populate("passengerid", "name email")
            .populate("driverid", "name email")
        return res.status(200).json(updateRide)
    } catch (error) {
        next(error)
    }
}
// start Ride
export const startRide = async (req, res, next) => {
    try {
        const { id } = req.params
        const { userId } = req
        const ride = await RideModel.findById(id)
        if (!ride) {
            return res.status(403).json({ message: "ride is not found" })
        }
        if (ride?.driverid?.toString() !== userId.toString()) {
            return res.status(403).json({ message: "you are not auth" })
        }
        if (ride.status !== "accepted") {
            return res.status(403).json({ message: "ride can not be started" })
        }
        ride.status = "started"
        await ride.save()
        ride.stratedAt = new Date()
        await ride.save()
        const updateRide = await RideModel.findById(id)
            .populate("passengerid", "name email")
            .populate("driverid", "name email")
        return res.status(200).json({ message: "ride started", updateRide })
    } catch (error) {
        next(error)
    }
}
// completed Ride
export const completedRide = async (req, res, next) => {
    try {
        const { id } = req.params
        const { userId } = req
        const { fare } = req.body
        const driver = await DriverModel.findOne({ userId })
        const ride = await RideModel.findById(id)
        if (!ride) {
            return res.status(403).json({ message: "ride is not found" })
        }
        if (ride?.driverid?.toString() !== userId.toString()) {
            return res.status(403).json({ message: "you are not auth" })
        }
        if (ride.status !== "started") {
            return res.status(403).json({ message: "ride must be started" })
        }
        ride.status = "completed"
        ride.fare = fare
        await ride.save()
        ride.completedAt = new Date()
        await ride.save()
        driver.isAvaillabel = true
        await driver.save()
        const updateRide = await RideModel.findById(id)
            .populate("passengerid", "name email")
            .populate("driverid", "name email")
        return res.status(200).json({ message: "ride complete", updateRide })
    } catch (error) {
        next(error)
    }
}
// cancel Ride
export const canceledRide = async (req, res, next) => {
    try {
        const { id } = req.params
        const { userId } = req
        const ride = await RideModel.findById(id)
        if (!ride) {
            return res.status(401).json({ message: "Ride not found" })
        }
        const isPassnger = ride.passengerid?.toString() === userId.toString() // true or false
        const isDriver = ride.driverid?.toString() === userId.toString() // true or false
        if (!isPassnger && !isDriver) {
            return res.status(401).json({ message: "Ride not found" })
        }
        if (ride.status === "started" || ride.status === "completed" || ride.status === "cancelled") {
            return res.status(401).json({ message: "Ride is can not cancel" })
        }
        ride.status = "cancelled"
        await ride.save()
        if (ride.driverid) {
            const driver = await DriverModel.findOne({ userId: ride.driverid })
            driver.isAvaillabel = true
            await driver.save()
        }
        const updateRide = await RideModel.findById(id)
            .populate("passengerid", "name email")
        return res.status(200).json({ message: "ride cancel", ride: updateRide })
    } catch (error) {
        next(error)
    }
}