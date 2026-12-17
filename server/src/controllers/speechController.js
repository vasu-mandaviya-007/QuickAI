// src/controllers/audioController.js
import OpenAI from 'openai';

// Apne NVIDIA client ko initialize karein
const nvidiaClient = new OpenAI({
    baseURL: "https://integrate.api.nvidia.com/v1",
    apiKey: process.env.NVIDIA_API_KEY,
});
 

export const generateAudio = async (req, res) => {

    try {

        const { text, model } = req.body;

        if (!text) {
            return res.status(400).json({ error: "Text is required" });
        }

        console.log(model)

        // 1. Direct Fetch Request to NVIDIA's specific Audio API
        const response = await fetch("https://ai.api.nvidia.com/v1/audio/speech", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}`,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg" // Humein return mein MP3 audio chahiye
            },
            body: JSON.stringify({
                // Aap nvidia/riva-tts ya dashboard mein dikhne wala koi bhi TTS model use kar sakte hain
                model: model || "nvidia/riva-tts",
                voice: "English-US.Male-1",
                input: text
            })
        });

        // 2. Agar API ne 404 ya 500 error diya, toh actual message capture karein
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`NVIDIA API Error (${response.status}): ${errorText}`);
        }

        // 3. Audio Stream ko Buffer mein convert karein
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // 4. React frontend ko file bhej dein
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Length', buffer.length);
        res.send(buffer);

    } catch (error) {
        console.error("TTS Error:", error);
        res.status(500).json({ error: "Audio generate karne mein problem aayi" });
    }
}