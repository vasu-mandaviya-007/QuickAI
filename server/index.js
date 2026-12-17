import express from "express";
import cors from "cors";
import "dotenv/config";
import { clerkMiddleware, requireAuth } from '@clerk/express'
import aiRouter from "./src/routes/aiRouter.js";
import connectCloudinary from "./src/config/cloudinary.js";
import userRouter from "./src/routes/userRoutes.js";

const app = express()
 
app.use(cors())
// app.use(express.json())
app.use(clerkMiddleware())

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const PORT = process.env.PORT || 3001;

await connectCloudinary(); 

app.get("/", async (req, res) => {

    res.send("Hello World")

})

app.use((req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
        const time = Date.now() - start;
        console.log(`${req.method} ${req.url} ${res.statusCode} ${time}ms`);
    });

    next();
});



// ALL the Below routes will be Required
app.use(requireAuth());

app.use("/api/ai", aiRouter);

app.use("/api/user", userRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})

// cloudinary.config({
//     cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//     api_key: process.env.CLOUDINARY_API_KEY,
//     api_secret: process.env.CLOUDINARY_API_SECRET
// })