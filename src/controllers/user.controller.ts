import type { NextFunction, Request, Response } from "express";
import { userModel, type IUser } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { emailSchema, passwordSchema, userForgotPasswordSchema, userLoingSchema, userSignupSchema } from "../schema/user.schema.js";
import { generateJWT } from "../utils/generateJWT.js";
import crypto from "crypto";
import { success } from "zod";

export const getMe = asyncHandler(async (req: Request, res: Response) => {
    const userId = res.locals.userId;

    if(!userId) {
        throw new AppError(400, "please login/signup");
    }

    const userData = await userModel.findById(userId);

    if(!userData) {
        throw new AppError(400, "User is not available");
    }

    return res.status(200).json({success: true, data: userData});
});

export const userLogin = asyncHandler(async (req: Request, res: Response) => {
    const parsedData = userLoingSchema.safeParse(req.body);

    if(!parsedData.success) {
        throw  new AppError(422, parsedData.error.toString());
    }

    const { email, password } = parsedData.data;

    const user = await userModel.findOne({ email, isDeleted: false }).select("+password");

    if(!user) {
        throw new AppError(401, "Invalid email or password");
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
        throw new AppError(401, "Invalid email or password");
    }

    const token = generateJWT(user._id.toString());

    res.status(200)
        .cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })
        .json({
            success: true,
            message: "User login successful."
        });

});

export const userSignup = asyncHandler(async (req: Request, res: Response) => {
    const parsedData = userSignupSchema.safeParse(req.body);
    if(!parsedData.success) {
        throw new AppError(400, parsedData.error.toString());
    }

    const {userName, email, password} = parsedData.data;

    const user = await userModel.findOne({
        $or: [{ userName }, { email }]
    });


    if(user) {
        throw new AppError(409, "UserName or Email already exist");
    }

    const newUser = await userModel.create({userName, email, password});

    const token = newUser.createHash();

    res.status(200)
        .cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })
        .json({
            success: true,
            message: "User SignUp successful."
        });
});

export const deleteMe = asyncHandler(async (req: Request, res: Response) => {
    const userId = res.locals.userId;
    console.log(userId);

    const user = await userModel.findByIdAndUpdate(userId, {isDeleted: true}, { new: true });
    console.log(user);
    if(!user) {
        throw new AppError(404, "User not found");
    }

    res.status(200).json({success: true, message: "User deleted!"});
});

export const userLogout = asyncHandler(async (req: Request, res: Response) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });

    res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });
});

export const userChangePassword = asyncHandler(async (req: Request, res: Response) => {
    const parsedData = userForgotPasswordSchema.safeParse(req.body);
    const userId = res.locals.userId;

    if(!parsedData.success) {
        throw new AppError(409, "old password and new password are required or not follow password format");
    }

    const {newPassword, oldPassword} = parsedData.data;

    const user = await userModel.findById(userId).select("+password");
    
    if(!user) {
        throw new AppError(404, "User not found");
    }

    const isPasswordMatch = user.comparePassword(newPassword);

    if(!isPasswordMatch) {
        throw new AppError(404, "Old password is incorrect");
    }

    user.password = newPassword;

    user.save();

    res.status(200).json({
        success: true,
        message: "Password updated successfully"
    });

});

export const userForgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const parsedData = emailSchema.safeParse(req.body);

    if(!parsedData.success) {
        throw new AppError(401, "Incorrect email format");
    }

    const {email} = parsedData.data;

    const user = await userModel.findOne({email});

    if(!user) {
        return res.status(200).json({success: true, message: "If email exists, reset link sent"})
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    user.passwordResetToken = hashedToken;
    user.passwordResetExpiry = new Date(Date.now() + 15 * 60 * 1000);

    await user.save({ validateBeforeSave: false });

    const resetLink = `https://yourfrontend.com/reset-password/${resetToken}`;
    console.log("resetLink: ", resetLink);
    // sendEmail(user.email, resetLink);

    res.status(200).json({ success:true, message: "Password reset link sent" });

});

export const userResetPassword = asyncHandler(async (req: Request, res: Response) => {
    const {token} = req.params;
    
    const parsedData = passwordSchema.safeParse(req.body);

    if (!token) {
        throw new AppError(400, "Reset token is required");
    }

    if(!parsedData.success) {
        throw new AppError(400, "Password format is wrong");
    }

    const {password} = parsedData.data;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await userModel.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpiry: { $gt: Date.now() }
    }).select("+passwordResetToken +passwordResetExpiry");;

    if (!user) {
        throw new AppError(400, "Token invalid or expired");
    }

    user.password = password; // pre-save hook will hash
    user.passwordResetToken = null;
    user.passwordResetExpiry = null;

    await user.save();

    res.json({ success: true, message: "Password reset successful" });

})