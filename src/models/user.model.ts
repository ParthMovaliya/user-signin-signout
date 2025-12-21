import bcrypt from "bcryptjs";
import mongoose, { Document, Schema } from "mongoose";
import jwt from "jsonwebtoken";

export interface IUser extends Document {
    userName: string;
    email: string;
    password: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    passwordResetToken: String|null;
    passwordResetExpiry: Date|null;

    comparePassword(pass: string): Promise<boolean>;
    createHash(): string;
}

const userSchema = new Schema<IUser>({
    userName: {type: String, required: true, unique: true, trim: true},
    email: {type: String, required: true, unique: true, trim: true},
    password: {type: String, required: true, trim: true, select: false},
    isDeleted: {type: Boolean, default: false},
    passwordResetToken: {type: String, default: null, select: false},
    passwordResetExpiry: {type: Date, default: null, select: false},
}, {timestamps: true});

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return ;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (pass: string): Promise<boolean> {
    return bcrypt.compare(pass, this.password);
};

userSchema.methods.createHash = function (): string {
    if (!process.env.JWT_USER_PASSWORD) {
        throw new Error("JWT secret not configured");
    }

    return jwt.sign(
        { userId: this._id.toString() },
        process.env.JWT_USER_PASSWORD,
        { expiresIn: "7d" }
    );
};

export const userModel = mongoose.model<IUser>("User", userSchema);