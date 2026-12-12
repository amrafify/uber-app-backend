import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import { acceptRide, canceledRide, completedRide, createRides, getRide, getRides, startRide } from "../controllers/Ride.controller.js"



const router = express.Router()
router.use(authMiddleware)

router.post("/create", createRides)
router.get("/", getRides)
router.get("/:id", getRide)
router.put("/:id/accept", acceptRide)
router.put("/:id/start", startRide)
router.put("/:id/complete", completedRide)
router.put("/:id/cancel", canceledRide)
export default router