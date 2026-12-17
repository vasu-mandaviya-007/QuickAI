import OpenAI from 'openai';
import { deepSeekCodeGenerator } from '../services/code-generation/deepseek.js';
import { nvidiaCodeGenerator } from '../services/code-generation/nvidia.js';
import { microsoftCodeGenerator } from '../services/code-generation/microsoft.js';

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

const models = {
    "deepseek/deepseek-v3.2": deepSeekCodeGenerator,
    "deepseek-ai/deepseek-v3.2": nvidiaCodeGenerator,
    "meta/llama-3.1-8b-instruct": nvidiaCodeGenerator,
    "google/gemma-7b": nvidiaCodeGenerator,
    "google/gemma-2-27b-it": nvidiaCodeGenerator,
    "microsoft/phi-4-mini-instruct": microsoftCodeGenerator,
}

// src/controllers/codeController.js

const modelConfigs = {
    // DeepSeek R1 NEEDS 0.6 to prevent its reasoning engine from getting stuck
    "deepseek-ai/deepseek-r1": {
        temperature: 0.6,
        top_p: 0.95,
        max_tokens: 4096
    },
    // Standard DeepSeek Coder prefers low temperatures for precise syntax
    "qwen/qwen2.5-coder-32b-instruct": {
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 2048
    },
    // Llama 3 generates the most consistent code between 0.2 and 0.3
    "meta/llama3-70b-instruct": {
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 2048
    },
    // Gemma 2 likes a slightly higher Top-P to prevent repetitive loops
    "google/gemma-2-27b-it": {
        temperature: 0.2,
        top_p: 0.8,
        max_tokens: 2048
    },
    "deepseek-ai/deepseek-v3.2": {
        temperature: 0.5,
        top_p: 0.95,
        max_tokens: 5000,
        extraParams: {
            chat_template_kwargs: { "thinking": true }
        }
    },
    "microsoft/phi-4-mini-instruct" : {
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 2048
    }
};

export const generateCode = async (req, res) => {

    try {

        const { prompt, model } = req.body;

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const codeGenerator = models[model];

        console.log(`Generating code with model: ${model}`)

        if (!codeGenerator) {
            res.status(400).json({ success: false, message: "Invalid model selected" });
            return;
        }

        const config = modelConfigs[model] || { temperature: 0.2, top_p: 0.7, max_tokens: 1024 };

        await codeGenerator(prompt, model, config, res)

        // 4. Tell the client the stream is finished
        res.write('data: [DONE]\n\n');
        res.end();


    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: "Error generating code", error: error.message });
    }
}
