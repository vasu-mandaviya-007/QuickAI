import OpenAI from "openai";

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});


export const deepSeekCodeGenerator = async (prompt, model, config, res) => {

    try {

        const stream = await openai.chat.completions.create({
            model: model,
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

        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
                // SSE format requires data to be prefixed with 'data: ' and end with '\n\n'
                res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
            }
        }

    } catch (error) {

        console.log("DeepSeek Code generation error", error);

    }

}