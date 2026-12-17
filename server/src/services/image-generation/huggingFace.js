
export const generateHuggingFaceImage = async (prompt, config) => {

    const { width, height } = config;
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
                inputs: prompt,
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

    return base64Image;

}


// const buildRealisticPrompt = (userPrompt) =>
//     `${userPrompt}, photorealistic, DSLR photo, natural lighting, ultra detailed, 8k`;


// export const generateHuggingFaceImage = async (prompt, config, retries = 2) => {
//     const { width, height } = config;
//     const randomSeed = Math.floor(Math.random() * 1000000);

//     // FLUX requires dimensions to be multiples of 16
//     const safeWidth = Math.round(width / 16) * 16;
//     const safeHeight = Math.round(height / 16) * 16;

//     for (let attempt = 0; attempt <= retries; attempt++) {
//         const response = await fetch(
//             "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
//             {
//                 headers: {
//                     Authorization: `Bearer ${process.env.HF_ACCESS_TOKEN}`,
//                     "Content-Type": "application/json"
//                 },
//                 method: "POST",
//                 body: JSON.stringify({
//                     inputs: buildRealisticPrompt(prompt),
//                     parameters: {
//                         width: safeWidth,
//                         height: safeHeight,
//                         seed: randomSeed,
//                         num_inference_steps: 4 // schnell is distilled for 1-4 steps, more won't help
//                     }
//                 }),
//             }
//         );

//         if (response.status === 503) {
//             // Model is warming up — HF returns { error, estimated_time }
//             const body = await response.json().catch(() => ({}));
//             const waitMs = Math.min((body.estimated_time || 5) * 1000, 15000);
//             await new Promise((res) => setTimeout(res, waitMs));
//             continue; // retry
//         }

//         if (!response.ok) {
//             const errorText = await response.text();
//             throw new Error(`Hugging Face API Error: ${errorText}`);
//         }

//         const contentType = response.headers.get("content-type") || "image/jpeg";
//         const arrayBuffer = await response.arrayBuffer();
//         const buffer = Buffer.from(arrayBuffer);

//         return `data:${contentType};base64,${buffer.toString('base64')}`;
//     }

//     throw new Error("Hugging Face model did not become ready in time, please try again.");
// };