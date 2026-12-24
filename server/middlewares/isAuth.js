import jwt from "jsonwebtoken"


const isAuth = async (req,res,next) => {
    const {token} = req.cookies

    if (!token) {
        return res.status(401).json({message:"Authentication required"})
    }

    let verifyToken
    try {
        verifyToken = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
        return res.status(401).json({message:"Invalid or expired authentication token"})
    }

    req.userId = verifyToken.userId
    next()
    
}

export default isAuth