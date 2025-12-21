import { Router } from "express";
import { deleteMe, getMe, userChangePassword, userForgotPassword, userLogin, userLogout, userResetPassword, userSignup } from "../controllers/user.controller.js";
import { userMiddleware } from "../middleware/auth.js";

const userRoute = Router();

userRoute.get("/me", userMiddleware, getMe);

userRoute.post("/login", userLogin);

userRoute.post("/signup", userSignup);

userRoute.get("/logout", userMiddleware, userLogout);

userRoute.patch("/me/change-password", userMiddleware, userChangePassword);

userRoute.post("/forgot-password", userForgotPassword);

userRoute.post("/reset-password/:token", userResetPassword);

userRoute.delete("/me", userMiddleware, deleteMe);

export default userRoute;