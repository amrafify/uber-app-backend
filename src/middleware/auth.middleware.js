import JWT from "jsonwebtoken"

function authMiddleware(req, res, next) {
    // const authHeader = req.headers.authorization
    // if (!authHeader || !authHeader.startsWith("Bearer ")) {
    //     return res.status(401).json({ message: "Unauthorized" })
    // }
    // const token = authHeader.split(" ")[1]
    const token = req.cookies.accessToken
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" })
    }
    try {
        const decoded = JWT.verify(token, process.env.JWTKEY)
        req.userId = decoded.id
        req.userName = decoded.name
        next()
    } catch (error) {
        console.log(error);
        return res.status(401).json({ message: "Unauthorized" })
    }
}
export default authMiddleware