import express from "express"
import { registersUser, login, myId, registerValidat, loginValidat } from "../controllers/User.controller.js"
import authMiddleware from "../middleware/auth.middleware.js"
const router = express.Router()


router.post("/register", registerValidat, registersUser)
router.post("/login", loginValidat, login)
router.get("/me", authMiddleware, myId)
export default router