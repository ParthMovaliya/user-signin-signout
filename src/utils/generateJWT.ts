import jwt from "jsonwebtoken";

export const generateJWT = (id: string) => {
    return jwt.sign({id}, process.env.JWT_USER_PASSWORD as string)
}