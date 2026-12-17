import express from "express";
import { auth } from "../middlewares/Auth.js";
import { getPublishedCreations, getUserCreations, getUserPlan, toggleLikeCreation } from "../controllers/userController.js";

const userRouter = express.Router();

userRouter.post("/user-plan", getUserPlan);

userRouter.get("/get-user-creations", auth, getUserCreations);

userRouter.get("/get-published-creations", auth, getPublishedCreations);

userRouter.post("/toggle-like-creation", auth, toggleLikeCreation);

export default userRouter;