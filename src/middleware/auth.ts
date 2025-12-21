import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const userMiddleware = asyncHandler((req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.token;
    if (!token) {
        throw new AppError(401, "No token provided");
    }

    const JWT_SECRET = process.env.JWT_USER_PASSWORD;
    if (!JWT_SECRET) {
        throw new AppError(500, "JWT secret missing");
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    res.locals.userId = decoded.id;
    next();
});
