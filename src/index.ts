import express from "express";
import dotenv from "dotenv";
import userRoute from "./routes/user.routes.js";
import { connectDB } from "./config/db.js";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler.js";
import cookieParser from "cookie-parser";

const app = express();
dotenv.config();

app.use(express.json());
app.use(cors());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
    

connectDB();

app.use("/api/v1/user", userRoute);

//for handling error
app.use(errorHandler);

app.listen(3000, () => {
    console.log("Appn is running on port 3000");
});