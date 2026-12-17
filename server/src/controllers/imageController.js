import {getModelFunction} from "../services/image-generation/factory.js"
import { v2 as cloudinary } from "cloudinary"; 
import sql from "../config/db.js";


export const generateImage = async (req, res) => { 
 
    try {

        const { userId } = req.auth();
        const { prompt, style, count = 1, ratio = "1:1", publish, model } = req.body;

        if (req.plan !== "premium") {
            return res.json({
                success: false,
                message: "Premium required", 
            });
        }

        if (!model) {
            return res.status(400).json({ success: false, message: "Model is required" });
        }

        // 1. Set headers for NDJSON streaming
        res.setHeader('Content-Type', 'application/x-ndjson');
        res.setHeader('Transfer-Encoding', 'chunked');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const sizeMap = {
            "1:1": { width: 1024, height: 1024 },
            "16:9": { width: 1280, height: 720 },
            "9:16": { width: 720, height: 1280 },
            "4:5": { width: 800, height: 1000 },
        };

        const config = sizeMap[ratio] || sizeMap["1:1"];

        const finalPrompt = `
        ${prompt},
        ${style} style,
        ultra detailed,
        professional photography,
        cinematic lighting,
        sharp focus,
        realistic textures
        `;

        // const safeCount = Math.min(count, 4);

        const safeCount = Math.min(count, 4);
        const images = [];

        // 2. Grab the correct AI function from the Factory 
        const generateAiImage = getModelFunction(model);


        // 3. Generate images sequentially and stream them as they are ready
        for (let i = 0; i < safeCount; i++) {
            try {
                // Call the pure Service (Hugging Face or Clipdrop)
                const base64Image = await generateAiImage(finalPrompt, config);

                // Upload to Cloudinary
                const cloudinaryResponse = await cloudinary.uploader.upload(
                    base64Image,
                    {
                        folder: "quickai/images",
                        public_id: `image_${Date.now()}_${Math.random()}`,
                        overwrite: true,
                        resource_type: "image"
                    }
                );

                images.push(cloudinaryResponse.secure_url);

                // Stream immediately to the React frontend
                const payload = JSON.stringify({ index: i, image: cloudinaryResponse.secure_url });
                res.write(payload + '\n');

            } catch (loopError) {
                console.error(`Error on image ${i}:`, loopError);
                res.write(JSON.stringify({ index: i, error: loopError.message }) + '\n');
            }
        }


        // 4. Save to Database once all are generated
        if (images.length > 0) {
            await sql`INSERT INTO creations (user_id, prompt, content, type, publish) VALUES (${userId}, ${prompt}, ${JSON.stringify(images)}, ${"image"}, ${publish === true})`;
        }

        // 5. Close the connection
        res.end();

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Error generating image",
        });
    }
};