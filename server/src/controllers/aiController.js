
import { GoogleGenAI } from "@google/genai";
import sql from "../config/db.js";
import { clerkClient } from "@clerk/express";
import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";

// No need for createRequire anymore
import pdf from '@cedrugs/pdf-parse';




const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generateArticle = async (req, res) => {

    try {

        const { userId } = req.auth();
        const { topic, length, language, tone } = req.body;

        const plan = req.plan;
        const free_usage = req.free_usage;

        // Target Keywords: ${keywords}.
        const prompt = `
            You are an expert SEO article writer. 
            Task: Write a ${tone} article about "${topic}" in ${language}.
            
            Requirements:
            1. Length: Approximately ${length} words.
            2. Structure: 
                - A catchy Title.
                - An engaging Intro (approx 100 words).
                - A strong Conclusion.        
        `;

        if (plan !== "premium" && free_usage >= 10) {
            return res.json({ success: false, message: "Free usage limit reached. Please upgrade to premium." })
        }

        const streamResult = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: [{ type: "input_text", text: prompt }],
            generationConfig: {
                maxOutputTokens: Number(length) || 500,
            },
        });

        // ✅ streaming headers
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        let fullContent = "";

        for await (const chunk of streamResult) {
            const text = chunk?.candidates?.[0]?.content?.parts?.[0]?.text || "";

            if (!text) continue;

            fullContent += text;
            // console.log(text)
            res.write(text);   // send chunk to frontend
        }

        console.log(fullContent);

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${prompt}, ${fullContent}, ${"article"})`;

        if (plan !== "premium") {
            // await sql`UPDATE users SET free_usage = free_usage + 1 WHERE user_id = ${userId}`;
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1
                }
            })
        }

        res.end();


        // res.json({ success: true, article: fullContent });

    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error generating article", error: error.message });
    }

}


export const generateBlogTitle = async (req, res) => {

    try {

        const { userId } = req.auth();
        const { prompt } = req.body;

        const plan = req.plan;
        const free_usage = req.free_usage;

        if (plan !== "premium" && free_usage >= 10) {
            return res.json({ success: false, message: "Free usage limit reached. Please upgrade to premium." })
        }

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                {
                    type: "input_text",
                    text: prompt
                }
            ],
            maxOutputTokens: 100
        })

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${prompt}, ${response.text}, ${"blog-title"})`;

        if (plan !== "premium") {
            // await sql`UPDATE users SET free_usage = free_usage + 1 WHERE user_id = ${userId}`;
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1
                }
            })
        }

        res.json({ success: true, title: response.text });

    } catch (error) {
        res.status(500).json({ success: false, message: "Error generating blog title", error: error.message });
    }

}

async function query(data) {
    const response = await fetch(
        "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
        {
            headers: {
                Authorization: `Bearer ${process.env.HF_ACCESS_TOKEN}`,
                "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify(data),
        }
    );
    const result = await response.blob();
    return result;
}


export const generateHuggingFaceImage = async (req, res) => {

    const { prompt, style, count = 1, ratio = "1:1", publish } = req.body;

    // 1. Set headers for streaming
    res.setHeader('Content-Type', 'application/x-ndjson');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const { userId } = req.auth();

    const sizeMap = {
        "1:1": { width: 1024, height: 1024 },
        "16:9": { width: 1280, height: 720 },
        "9:16": { width: 720, height: 1280 },
        "4:5": { width: 800, height: 1000 },
    };

    const { width, height } = sizeMap[ratio];

    const plan = req.plan;

    if (plan !== "premium") {
        return res.json({ success: false, message: "This feature is only available for premium users. Please upgrade to premium." })
    }

    const finalPrompt = `
            ${prompt},
            ${style} style,
            ultra detailed,
            professional photography,
            cinematic lighting,
            sharp focus,
            high resolution,
            realistic textures
            `;

    const images = []


    for (let i = 0; i < count; i++) {

        try {

            const randomSeed = Math.floor(Math.random() * 1000000);

            const response = await fetch(
                "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
                {
                    headers: {
                        Authorization: `Bearer ${process.env.HF_ACCESS_TOKEN}`,
                        "Content-Type": "application/json"
                    },
                    method: "POST",
                    body: JSON.stringify({
                        inputs: finalPrompt,
                        parameters: { width, height, seed: randomSeed }
                    }),
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Hugging Face API Error: ${errorText}`);
            }


            const arrayBuffer = await response.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            const base64Image = `data:image/jpeg;base64,${buffer.toString('base64')}`;

            const cloudinaryResponse = await cloudinary.uploader.upload(
                base64Image,
                {
                    folder: "quickai/images",
                    public_id: `image_${Date.now()}`,
                    overwrite: true,
                    resource_type: "image"
                }
            );

            images.push(cloudinaryResponse.secure_url)


            // res.write(`data: ${JSON.stringify({ image: base64Image })}\n\n`); // send each image as a separate event
            // 4. Send the image to the client immediately, followed by a newline
            const payload = JSON.stringify({ index: i, image: cloudinaryResponse.secure_url });
            res.write(payload + '\n');

            // res.json({ success: true, image: images });

        } catch (error) {
            console.log(error)
            res.status(500).json({ success: false, message: "Error generating image", error: error.message });
        }

    }

    await sql`INSERT INTO creations (user_id, prompt, content, type, publish) VALUES (${userId}, ${prompt}, ${JSON.stringify(images)}, ${"image"}, ${publish})`;

    res.end()


}

// export const generateImage = async (req, res) => {

//     try {

//         const { userId } = req.auth();
//         const { prompt, style, count, publish } = req.body;

//         const plan = req.plan;

//         if (plan !== "premium") {
//             return res.json({ success: false, message: "This feature is only available for premium users. Please upgrade to premium." })
//         }

//         const form = new FormData()
//         const finalPrompt = `
//             ${prompt},
//             ${style} style,
//             ratio 16:9
//             ultra detailed,
//             professional photography,
//             cinematic lighting,
//             sharp focus,
//             high resolution,
//             realistic textures
//             `;
//         form.append('prompt', finalPrompt)

//         const images = []

//         for (let i = 0; i < count; i++) {

//             const response = await axios.post("https://clipdrop-api.co/text-to-image/v1", form, {
//                 headers: {
//                     "x-api-key": process.env.CLIPDROP_API_KEY,
//                 },
//                 responseType: "arraybuffer"
//             })

//             const base64Image = `data:image/png;base64,${Buffer.from(response.data, "binary").toString("base64")}`;

//             const cloudinaryResponse = await cloudinary.uploader.upload(base64Image, {
//                 folder: "quickai/images",
//                 public_id: `image_${Date.now()}`,
//                 overwrite: true,
//                 resource_type: "image"
//             })

//             images.push(cloudinaryResponse.secure_url)

//         }

//         await sql`INSERT INTO creations (user_id, prompt, content, type, publish) VALUES (${userId}, ${prompt}, ${images.join(", ")}, ${"image"}, ${publish})`;

//         res.json({ success: true, image: images });

//     } catch (error) {
//         console.log(error)
//         res.status(500).json({ success: false, message: "Error generating image", error: error.message });
//     }

// }

export const generateImage = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { prompt, style, count = 1, publish } = req.body;

        if (req.plan !== "premium") {
            return res.json({
                success: false,
                message: "Premium required",
            });
        }

        const finalPrompt = `
        ${prompt},
        ${style} style,
        ultra detailed,
        professional photography,
        cinematic lighting,
        sharp focus,
        realistic textures
        `;

        const safeCount = Math.min(count, 4);

        const requests = Array.from({ length: safeCount }).map(async () => {
            const form = new FormData();
            form.append("prompt", finalPrompt);

            const response = await axios.post(
                "https://clipdrop-api.co/text-to-image/v1",
                form,
                {
                    headers: {
                        "x-api-key": process.env.CLIPDROP_API_KEY,
                        ...form.getHeaders(),
                    },
                    responseType: "arraybuffer",
                }
            );

            const base64Image = `data:image/png;base64,${Buffer.from(response.data).toString("base64")}`;

            const upload = await cloudinary.uploader.upload(base64Image, {
                folder: "quickai/images",
                public_id: `image_${Date.now()}_${Math.random()}`,
            });

            return upload.secure_url;
        });

        const images = await Promise.all(requests);

        await sql`INSERT INTO creations (user_id, prompt, content, type, publish) VALUES (${userId}, ${prompt}, ${JSON.stringify(images)}, ${"image"}, ${publish === true})`;

        res.json({ success: true, images });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error generating image",
        });
    }
};


// If using CommonJS (require):
// import { InferenceClient } from "@huggingface/inference";

// // Initialize the Hugging Face client
// const hf = new InferenceClient(process.env.HF_ACCESS_TOKEN);

export const generateVideo = async (req, res) => {

    // const { prompt } = req.body;

    // try {
    //     // 1. Call the textToVideo SDK method
    //     const videoBlob = await hf.textToVideo({
    //         model: "damo-vilab/text-to-video-ms-1.7b", // A smaller model that fits on the free tier
    //         provider: "hf-inference",
    //         inputs: prompt,
    //         parameters: {
    //             num_frames: 16 // Optional: limits the video length to prevent free-tier timeouts
    //         }
    //     });

    //     // 2. Convert the returned Blob into a Buffer for Cloudinary
    //     const arrayBuffer = await videoBlob.arrayBuffer();
    //     const buffer = Buffer.from(arrayBuffer);
    //     const base64Video = `data:video/mp4;base64,${buffer.toString('base64')}`;

    //     // 3. Upload directly to Cloudinary
    //     const cloudinaryResponse = await cloudinary.uploader.upload(base64Video, {
    //         folder: "ai_generated_videos",
    //         resource_type: "video", // CRITICAL for MP4 files
    //     });

    //     console.log("Cloudinary Upload Response:", cloudinaryResponse.secure_url);

    //     // 4. Send the permanent Cloudinary URL to React
    //     res.status(200).json({
    //         success: true,
    //         videoUrl: cloudinaryResponse.secure_url
    //     });

    // } catch (error) {
    //     console.error("SDK Video Generation Error:", error);
    //     res.status(500).json({ error: "Failed to generate video. The model might be busy or loading." });
    // }
};


export const removeImageBackground = async (req, res) => {

    try {

        const { userId } = req.auth();
        const image = req.file;

        const plan = req.plan;

        // if (plan !== "premium") {
        //     return res.json({ success: false, message: "This feature is only available for premium users. Please upgrade to premium." })
        // }

        console.log(req.file)

        const cloudinaryResponse = await cloudinary.uploader.upload(image.path, {
            folder: "quickai/images",
            public_id: `image_${Date.now()}`,
            overwrite: true,
            resource_type: "image",
            transformation: [ 
                {
                    effect: "background_removal",
                    background_removal: "remove_the_background"
                }
            ],
        })

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${"Remove Background from image"}, ${cloudinaryResponse.secure_url}, ${"image"})`;

        res.json({ success: true, image: cloudinaryResponse.secure_url });

    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error removing background from image", error: error.message });
    }

}

export const clipdropRemoveImageBackground = async (req, res) => {

    try {

        const { userId } = req.auth();
        const image = req.file;

        const plan = req.plan;

        // if (plan !== "premium") {
        //     return res.json({ success: false, message: "This feature is only available for premium users. Please upgrade to premium." })
        // }

        // const form = new FormData()
        // form.append("image_file",image.path)
        const formData = new FormData();

        // IMPORTANT: use file path stream
        formData.append(
            "image_file",
            fs.createReadStream(req.file.path)
        );

        const response = await axios.post("https://clipdrop-api.co/remove-background/v1", formData, {
            headers: {
                "x-api-key": process.env.CLIPDROP_API_KEY,
            },
            responseType: "arraybuffer"
        })

        const base64Image = `data:image/png;base64,${Buffer.from(response.data, "binary").toString("base64")}`;

        const cloudinaryResponse = await cloudinary.uploader.upload(base64Image, {
            folder: "quickai/images",
            public_id: `image_${Date.now()}`,
            overwrite: true,
            resource_type: "image"
        })

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${"Remove Background from image"}, ${cloudinaryResponse.secure_url}, ${"image"})`;

        res.json({ success: true, image: cloudinaryResponse.secure_url });

    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error removing background from image", error: error.message });
    }

}

export const removeImageObject = async (req, res) => {

    try {

        const { userId } = req.auth();
        const image = req.file;
        const { object } = req.body;

        const plan = req.plan;

        if (!object) {
            return res.json({
                success: false,
                message: "Object is required"
            });
        }

        if (plan !== "premium") {

            return res.json({
                success: false,
                message: "This feature is only available for premium users. Please upgrade to premium."
            })

        }

        // sanitize label
        const cleanedObject = object
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "_");

        const cloudinaryResponse = await cloudinary.uploader.upload(image.path, {
            folder: "quickai/images",
            public_id: `image_${Date.now()}`,
            overwrite: true,
            resource_type: "image",
        })

        const imageUrl = cloudinary.url(cloudinaryResponse.public_id, {
            transformation: [
                {
                    effect: `gen_remove:${cleanedObject}`,
                }
            ],
            resource_type: "image"
        })

        // delete temp file
        fs.unlinkSync(image.path);

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${"Remove Object from image"}, ${imageUrl}, ${"image"})`;

        res.json({
            success: true,
            image: imageUrl
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error removing object from image", error: error.message });
    }

}


export const resumeReview = async (req, res) => {

    try {

        const { userId } = req.auth();
        const resume = req.file;

        const plan = req.plan;

        if (plan !== "premium") {
            return res.json({ success: false, message: "This feature is only available for premium users. Please upgrade to premium." })
        }

        if (resume.size > 5 * 1024 * 1024) {
            res.status(400).json({ success: false, message: "File size should be less than 5MB" });
        }

        console.log(resume.path)
        const dataBuffer = fs.readFileSync(resume.path);
        // const dataBuffer = req.file.buffer;

        const data = await pdf(dataBuffer);
        // console.log(data.text);


        // const pdfData = await pdf(dataBuffer);

        // const data = await pdf(dataBuffer);

        const prompt = `Review the following resume and provide feedback and suggestions for improvement:\n\n${data.text}`;

        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                {
                    type: "input_text",
                    text: prompt
                }
            ],
            maxOutputTokens: 1000
        });

        // console.log(result.text)

        // const content = result.choices[0].message.content;

        // await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES (${userId}, ${"Resume Review"}, ${response.text()}, ${"resume-review"})`;

        res.json({ success: true, content: result.text });

    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error reviewing resume", error: error.message });
    }

}


export const getImagesGalary = async (req, res) => {

    try {

        const creations = await sql`SELECT * FROM creations WHERE type=${"image"} ORDER BY created_at DESC`;

        const images = creations.map(item => ({
            id: item.id,
            prompt: item.prompt,
            images: JSON.parse(item.content), // convert JSON → array
            created_at: item.created_at,
        }));

        res.json({ success: true, images });

    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error fetching published creations", error: error.message });
    }

}

// export const generateCode = async (req, res) => {
//     try {

//         const { prompt } = req.body;

//         const response = await axios.post(
//             "https://openrouter.ai/api/v1/chat/completions",
//             {
//                 model: "deepseek/deepseek-v3.2",
//                 messages: [
//                     {
//                         role: "system",
//                         content: "You are an expert programmer. Generate clean and working code."
//                     },
//                     {
//                         role: "user",
//                         content: prompt
//                     }
//                 ],
//                 temperature: 0.2,
//                 stream : true
//             },
//             {
//                 headers: {
//                     Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//                     "Content-Type": "application/json"
//                 },
//                 responseType: "stream"
//             }
//         )

//         res.json({ success: true, code: response.data.choices[0].message.content });


//     } catch (error) {
//         console.log(error)
//         res.status(500).json({ success: false, message: "Error generating code", error: error.message });
//     }
// }

import OpenAI from 'openai';

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

export const generateCode = async (req, res) => {

    try {

        const { prompt } = req.body;

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const stream = await openai.chat.completions.create({
            model: "deepseek/deepseek-v3.2",
            messages: [
                {
                    role: "system",
                    content: "You are an expert programmer. Generate clean and working code. Note : generate the minimal code"
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            stream: true
        })

        // 3. Iterate over the stream chunks and pipe them to the client
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
                // SSE format requires data to be prefixed with 'data: ' and end with '\n\n'
                res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
            }
        }

        // 4. Tell the client the stream is finished
        res.write('data: [DONE]\n\n');
        res.end();

        // const response = await axios.post(
        //     "https://openrouter.ai/api/v1/chat/completions",
        //     {
        //         model: "deepseek/deepseek-v3.2",
        //         messages: [
        //             {
        //                 role: "system",
        //                 content: "You are an expert programmer. Generate clean and working code."
        //             },
        //             {
        //                 role: "user",
        //                 content: prompt
        //             }
        //         ],
        //         temperature: 0.2,
        //         stream: true
        //     },
        //     {
        //         headers: {
        //             Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        //             "Content-Type": "application/json"
        //         },
        //         responseType: "stream"
        //     }
        // )

        // res.json({ success: true, code: response.data.choices[0].message.content });


    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error generating code", error: error.message });
    }
}
