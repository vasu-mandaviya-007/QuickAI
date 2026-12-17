import axios from "axios";
import FormData from "form-data";

export const generateClipdropImage = async (prompt, config) => {

    const form = new FormData();
    form.append("prompt", prompt);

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

    return base64Image;


};