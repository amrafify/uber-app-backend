import { createTokens, setCookies, clearCookies, hashToken } from "../utils/tokens.js"
import UserModel from "../models/User.model.js"
import bcrypt from "bcrypt"
import JWT from "jsonwebtoken"
import DriverModel from "../models/Driver.model.js"
import expressValidator from "express-validator"
const { validationResult, body } = expressValidator
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^_\-])[A-Za-z\d@$!%*?&#^_\-]{8,}$/
// register Validat
export const registerValidat = [
    body("name").isString().trim().notEmpty().withMessage("name is required"),
    body("email").isString().isEmail().withMessage("must be email").trim().notEmpty().toLowerCase().withMessage("email is required"),
    body("password")
        .notEmpty()
        .withMessage("كلمة المرور مطلوبة")
        .matches(strongPasswordRegex)
        .withMessage(
            "كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف كبير وحرف صغير ورقم ورمز خاص (@$!%*?&#^_-)"
        )
]
export const loginValidat = [
    body("email").isString().isEmail().withMessage("must be email").trim().notEmpty().toLowerCase().withMessage("email is required"),
    body("password")
        .notEmpty()
        .withMessage("كلمة المرور مطلوبة")
        .matches(strongPasswordRegex)
        .withMessage(
            "كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف كبير وحرف صغير ورقم ورمز خاص (@$!%*?&#^_-)"
        )
]
// registers
export const registersUser = async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "خطأ في البيانات المدخلة",
            errors: errors.array().map((err) => ({
                field: err.path,
                message: err.msg,
            })),
        });
    }
    try {
        const { name, email, password, role } = req.body
        if (!name || !email || !password) {
            return res.status(400).json({ message: "ارجوا كتابه جميع البيانات المطلوبه" })
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "يجب ان يكون كلمه المرور 6 او اكثر" })
        }
        const existsEmail = await UserModel.findOne({ email })
        if (existsEmail) {
            return res.status(400).json({ message: "Email already exists" })
        }
        const hashPassword = await bcrypt.hash(password, 10)
        // const newUser = await UserModel.create({
        //     name,
        //     email,
        //     password: hashPassword,
        //     role: role || "user"
        // })
        const newUser = new UserModel({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashPassword,
            role: role || "user"
        })
        await newUser.save()
        if (newUser.role === "driver") {
            const driver = new DriverModel({
                userId: newUser._id
            })
            await driver.save()
        }
        const userRes = newUser.toObject()
        delete userRes.password
        return res.status(201).json({ message: "create done", user: userRes })
    } catch (error) {
        next(error)
    }
}

// login
export const login = async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "خطأ في البيانات المدخلة",
            errors: errors?.array().map((err) => ({
                field: err?.path,
                message: err?.msg,
            })),
        });
    }
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({ message: "ارجوا كتابه جميع البيانات المطلوبه" })
        }
        const user = await UserModel.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: "هناك خطا في الايميل او كلمه المرور" })
        }
        const matchPassword = await bcrypt.compare(password, user.password)
        if (!matchPassword) {
            return res.status(400).json({ message: "هناك خطا في الايميل او كلمه المرور" })
        }
        // const token = JWT.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWTKEY, { expiresIn: "7d" })
        // const userRes = user.toObject()
        // delete userRes.password
        // return res.status(200).json({ message: "login success", token, user: userRes })
        const tokens = createTokens(user)
        await UserModel.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(tokens.refreshToken) })
        setCookies(res, tokens)
        const userRes = user.toObject()
        delete userRes.password
        return res.status(200).json({ message: "login success", user: userRes })
    } catch (error) {
        next(error)
    }
}

// my id
export const myId = async (req, res) => {
    res.json({ userId: req.userId })
    // console.log();

}

export const refresh = async (req, res, next) => {
    try {
        const oldToken = req.cookies.refreshToken
        const reject = () => {
            clearCookies(res)
            return res.status(401).json({ message: "Unauthorized" })
        }
        if (!oldToken) return reject()

        let decoded
        try {
            decoded = JWT.verify(oldToken, process.env.JWT_REFRESH_KEY)
        } catch {
            return reject()
        }

        const user = await UserModel.findById(decoded.id)
        if (!user) return reject()

        const tokens = createTokens(user)
        const updated = await UserModel.findOneAndUpdate(
            { _id: user._id, refreshTokenHash: hashToken(oldToken) },
            { refreshTokenHash: hashToken(tokens.refreshToken) }
        )
        if (!updated) return reject()

        setCookies(res, tokens)
        return res.status(200).json({ message: "token refreshed" })
    } catch (error) {
        next(error)
    }
}

export const logout = async (req, res, next) => {
    try {
        const token = req.cookies.refreshToken
        if (token) {
            await UserModel.updateOne({ refreshTokenHash: hashToken(token) }, { $unset: { refreshTokenHash: 1 } })
        }
        clearCookies(res)
        return res.status(200).json({ message: "logout success" })
    } catch (error) {
        next(error)
    }
}