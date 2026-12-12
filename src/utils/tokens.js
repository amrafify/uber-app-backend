import JWT from "jsonwebtoken"
import crypto from "crypto"

const cookieOptions = () => {
    const isProd = process.env.NODE_ENV === "production"
    return { httpOnly: true, secure: isProd, sameSite: isProd ? "none" : "lax" }
}

export const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex")

export const createTokens = (user) => ({
    accessToken: JWT.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWTKEY, { expiresIn: "15m" }),
    refreshToken: JWT.sign({ id: user._id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_KEY, { expiresIn: "7d" })
})

export const setCookies = (res, { accessToken, refreshToken }) => {
    res.cookie("accessToken", accessToken, { ...cookieOptions(), maxAge: 15 * 60 * 1000 })
    res.cookie("refreshToken", refreshToken, { ...cookieOptions(), path: "/api/auth", maxAge: 7 * 24 * 60 * 60 * 1000 })
}

export const clearCookies = (res) => {
    res.clearCookie("accessToken", cookieOptions())
    res.clearCookie("refreshToken", { ...cookieOptions(), path: "/api/auth" })
}