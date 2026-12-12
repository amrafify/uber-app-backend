import express from "express"
import dotenv from "dotenv"
import connectDB from "./config/db.js"
import routerAuth from "./routes/auth.route.js"
import routerRide from "./routes/ride.route.js"
import cookieParser from "cookie-parser"
import cors from "cors"
dotenv.config()
const app = express()
const PORT = process.env.PORT
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}))
app.use(cookieParser())
connectDB()
app.use(express.json())
app.use("/api/auth", routerAuth)
app.use("/api/ride", routerRide)
app.use((err, req, res, next) => {
    console.error(err)
    const status = 500
    const massage = "Internal server error"
    res.status(status).json({ massage })
})
app.get("/", (req, res) => {
    res.status(200).json({ message: "welcome to Uber app" })
})
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);

})
