// import axios from "axios";

// import OpenAI from 'openai';

// const openai = new OpenAI({
//     baseURL: "https://openrouter.ai/api/v1",
//     apiKey: process.env.OPENROUTER_API_KEY,
// });


// export const generateGeminiImage = async (prompt) => {

//     console.log("Generating image with Gemini for prompt:", prompt);

//     const apiResponse = await openai.chat.completions.create({
//         model: 'sourceful/riverflow-v2-pro',
//         messages: [
//             {
//                 role: 'user',
//                 content: 'Generate a beautiful sunset over mountains',
//             },
//         ],
//         modalities: ['image'] 
//     });

//     // The response content will contain a base64 encoded image string
//     // embedded within markdown text.
//     console.log("Gemini response content:", apiResponse);
//     console.log("Gemini response content (raw):", apiResponse.choices[0].message);
//     // const content = response.data.choices[0].message.content;

//     return "";

// }



import OpenAI from 'openai';

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

export const generateGeminiImage = async (prompt, config) => {
    console.log("Generating image with Gemini (Nano Banana) for prompt:", prompt);

    const apiResponse = await openai.chat.completions.create({
        model: 'google/gemini-2.5-flash-image', // Nano Banana - correct slug
        messages: [
            {
                role: 'user',
                content: prompt, // use the actual prompt passed in, not hardcoded
            },
        ],
        modalities: ['image', 'text'],
    });

    const message = apiResponse.choices?.[0]?.message;

    // OpenRouter returns generated images inside message.images[], each with
    // an image_url.url that is a base64 data URI (data:image/png;base64,....)
    const imageUrl = message?.images?.[0]?.image_url?.url;

    if (!imageUrl) {
        console.error("No image returned from Gemini:", JSON.stringify(apiResponse, null, 2));
        throw new Error("Gemini did not return an image");
    }

    // This is already a data URI, so Cloudinary's uploader.upload() can accept it directly
    return imageUrl;
};