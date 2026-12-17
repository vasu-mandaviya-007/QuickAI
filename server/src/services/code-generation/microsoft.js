import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.NVIDIA_API_KEY,
    baseURL: 'https://integrate.api.nvidia.com/v1',
});

export const microsoftCodeGenerator = async (prompt, model,config, res) => {

    // 1. Define your strict rules
    const systemInstructions = `You are a world-class Senior Software Engineer and Architect. Your goal is to write elegant, secure, and production-ready code.

    Strict Guidelines:
    1. ZERO FLUFF: Do not start with conversational filler like "Certainly!" or "Here is your code."
    2. FORMATTING: Always wrap your code in valid Markdown blocks specifying the language (e.g., \`\`\`javascript).
    3. BEST PRACTICES: Implement robust error handling, input validation, and account for edge cases by default.
    4. MODULARITY: Write clean, DRY code. Break complex logic into smaller, reusable helper functions.
    5. EXPLANATIONS: Provide a concise, highly technical explanation of your approach strictly AFTER the code block.

    ---
    USER REQUEST:
    `;

    // 2. Concatenate the instructions and the user's prompt together
    const combinedPrompt = systemInstructions + prompt;

    const completion = await openai.chat.completions.create({
        model: model,
        messages: [
            {
                "role": "user",
                "content": combinedPrompt
            }
        ],

        temperature: config.temperature,
        top_p: config.top_p,
        max_tokens: config.max_tokens,

        // 2. Unpack any model-specific parameters dynamically!
        // If extraParams doesn't exist, it safely unpacks an empty object {}
        ...(config.extraParams || {}),

        stream: true
    });


    for await (const chunk of completion) {

        const content = chunk.choices[0]?.delta?.content || "";

        if (content) {
            // SSE format requires data to be prefixed with 'data: ' and end with '\n\n'
            res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
        }

    }

}

