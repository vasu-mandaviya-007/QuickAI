import { useAuth } from '@clerk/clerk-react'
import { Download, Eraser, Share, Sparkles } from 'lucide-react'
import React, { useState } from 'react'
import axios from "axios"
import toast from 'react-toastify'

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3001"

const RemoveBackground = () => {

    const [image, setImage] = useState("")
    const [editedImage, setEditedImage] = useState("")

    const { getToken } = useAuth()

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        // setImage("")
        console.log("Generating")
        try {

            const token = await getToken();

            const formData = new FormData();
            formData.append('image', image);

            const response = await axios.post("/api/ai/remove-image-background", formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            setEditedImage(response.data.image)

        } catch (error) {
            console.log(error)
            toast.error(error.message || "Error in Remove image background")
        }

    }

    const downloadImage = async (url) => {
        const response = await fetch(url);
        const blob = await response.blob();

        const blobUrl = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = "ai-image.png";
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    return (

        <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">

            <form onSubmit={onSubmitHandler} className="w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200">

                <div className="flex items-center gap-3">
                    <Sparkles className='w-6 h-6 text-[#FF4938]' />
                    <h1 className="text-xl font-semibold">Background Removal</h1>
                </div>

                <p className="mt-6 text-sm font-medium">Upload image</p>

                <input
                    accept="image/*"
                    type="file"
                    onChange={(e) => setImage(e.target.files[0])}
                    className="w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300 text-gray-600"
                    required
                />

                <p className="text-xs text-gray-500 font-light mt-1">Supports JPG, PNG, and other image formats</p>

                <button className="w-full flex justify-center items-center gap-2 bg-linear-to-r from-[#F6AB41] to-[#FF4938] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer">
                    <Eraser className='w-5 h-5' />
                    Remove background
                </button>

            </form>

            <div className="w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96">

                <div className="flex items-center gap-3">
                    <Eraser className='w-5 h-5 text-[#FF4938]' />
                    <h1 className="text-xl font-semibold">Processed Image</h1>
                </div>
                <div className="flex-1 flex justify-center items-center">

                    {
                        editedImage
                            ?
                            <div className='relative mt-3 h-fit group overflow-hidden '>

                                <div className='absolute right-4 top-4 translate-x-30 z-10 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-4'>
                                    <Share onClick={() => downloadImage(image)} className='font-semibold text-white bg-[#3c4043bf] rounded-full w-9 h-9 p-2 cursor-pointer' />
                                    <Download onClick={() => downloadImage(image)} className='font-semibold text-white bg-[#3c4043bf] rounded-full w-9 h-9 p-2 cursor-pointer' />
                                </div>
                                <div class="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>

                                <img src={editedImage} alt="Generated" className="w-full h-full object-top border border-gray-200 object-contain" />
                            </div>
                            :
                            <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
                                <Eraser className='w-9 h-9 text-gray-400' />
                                <p>Upload an image and click "Remove Background" to get started</p>
                            </div>
                    }
                </div>
            </div>

        </div>

    )

}

export default RemoveBackground
