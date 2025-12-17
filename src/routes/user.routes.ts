import { Router } from "express";
import { deleteMe, getMe, userChangePassword, userForgotPassword, userLogin, userLogout, userResetPassword, userSignup } from "../controllers/user.controller.js";
import { userMiddleware } from "../middleware/auth.js";

const userRoute = Router();

userRoute.get("/me", userMiddleware, getMe);

userRoute.post("/login", userLogin);

userRoute.post("/signup", userSignup);

userRoute.post("/logout", userMiddleware, userLogout);

userRoute.patch("/me/change-password", userChangePassword);

userRoute.post("/forgot-password", userForgotPassword);

userRoute.post("/reset-password", userResetPassword);

userRoute.delete("/me", userMiddleware, deleteMe);

export default userRoute;