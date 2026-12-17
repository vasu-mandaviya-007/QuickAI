

import React, { useState } from 'react';

import axios from "axios";
import { toast } from "react-toastify"
import { useAuth } from "@clerk/clerk-react"
import { Autocomplete, Button, FormControlLabel, Switch, TextField } from '@mui/material';

// Import icons
import { Sparkles, Settings, Loader2, Image as ImageIcon, } from 'lucide-react';
import { MdShare } from 'react-icons/md';
import { FaDownload, FaImage } from 'react-icons/fa6';
import { PiSpinner } from 'react-icons/pi';

const imageStyles = ["Realistic", "Ghibli style", "Anime style", "Cartoon style", "Fantasy style", "Realistic style", "3D style", "Portrait style"]

const models = [
    { label: "Clipdrop", value: "clipdrop" },
    { label: "HuggingFace", value: "huggingface" },
    { label: "Gemini 2.5 Flash Image Preview (Nano Banana)", value: "gemini" },
]

const GenerateImages = () => {

    const [loading, setLoading] = useState(false);
    const [prompt, setPrompt] = useState("");
    const [imageCount, setImageCount] = useState(1);
    const [style, setStyle] = useState(imageStyles[0]);
    const [selectedModel, setSelectedModel] = useState(models[0])
    const [publish, setPublish] = useState(false)
    const [content, setContent] = useState([])

    const { getToken } = useAuth();


    const [selectedRatio, setSelectedRatio] = useState("1:1")

    const imageRatios = [
        { label: "Square 1:1", value: "1:1", size: "w-4.5 h-4.5" },
        { label: "Landscape 16:9", value: "16:9", size: "w-6 h-3.5" },
        { label: "Portrait 9:16", value: "9:16", size: "w-3.5 h-6" }
    ]

    const downloadImage = async (image) => {

        if (!image) return;

        try {

            // Fetch the image as a blob (binary data)
            const response = await fetch(image);
            const blob = await response.blob();

            // Create a temporary URL for the blob
            const blobUrl = window.URL.createObjectURL(blob);

            // Create a hidden link and click it
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `quickAI-${Date.now()}.jpg`; // Set the filename
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);

        } catch (error) {

            toast.error("Failed to download")
            console.error('Download failed:', error);

        }

    };


    const generateClipdropImage = async () => {

        setLoading(true);

        try {

            const token = await getToken()

            const response = await axios.post("/api/ai/generate-image", {
                prompt,
                style,
                count: imageCount,
                publish: publish
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (response.data.success) {
                setContent(response.data.images)
            } else {
                toast.error(response.data.message)
            }

        } catch (error) {

            toast.error(error.message || "Error generating image")
            console.log(error)

        } finally {
            setLoading(false)
        }

    }


    const generateImageUsingHuggingFace = async () => {

        setLoading(true);
        setContent([])

        try {

            const token = await getToken()

            const response = await fetch("http://localhost:3001/api/ai/generate-image", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    prompt,
                    style,
                    model: selectedModel.value,
                    count: imageCount,
                    ratio: selectedRatio,
                    publish: publish
                })
            })

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Server error");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let done = false;

            let buffer = '';

            while (!done) {
                const { value, done: readerDone } = await reader.read();
                done = readerDone;

                if (value) {
                    // 2. Append the new incoming chunk to the buffer
                    buffer += decoder.decode(value, { stream: true });

                    // 3. Process the buffer as long as it contains a full line (denoted by \n)
                    let boundary = buffer.indexOf('\n');

                    while (boundary !== -1) {
                        // Extract the complete line
                        const completeLine = buffer.slice(0, boundary).trim();

                        // Remove the processed line from the buffer
                        buffer = buffer.slice(boundary + 1);

                        if (completeLine) {
                            try {
                                // 4. Safely parse the complete JSON string
                                const data = JSON.parse(completeLine);

                                if (data.image) {
                                    setContent((prev) => [...prev, data.image]);
                                } else if (data.error) {
                                    toast.error(data.error);
                                    console.error("Server returned an error:", data.error);
                                }
                            } catch (parseError) {
                                console.error("Failed to parse JSON line:", parseError);
                            }
                        }

                        // Check if there's another newline in the remaining buffer
                        boundary = buffer.indexOf('\n');
                    }
                }
            }

        } catch (error) {

            toast.error(error.message.message || "Error generating image")
            console.log(error)

        } finally {
            setLoading(false)
        }

    }


    return (

        <div className={`min-h-full p-6 bg-[#f4f7fe] dark:bg-dark-secondary transition-colors h-full overflow-auto font-sans`}>

            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 ">

                {/* LEFT COLUMN: Inputs */}
                <div className={`w-full lg:w-5/11 p-6 rounded-lg h-fit border shadow-sm flex flex-col gap-6 dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

                    {/* Header */}
                    <div className="flex items-center gap-2 pb-2">
                        <Sparkles className={`w-5 h-5 text-[#695cfe]`} />
                        <h2 className="text-xl font-bold">Create Image</h2>
                    </div>

                    <TextField
                        variant='outlined'
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        fullWidth
                        multiline
                        rows={4}
                        autoComplete="off"
                        label={"Image Description"}
                    />

                    {/* Parameters Section */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-2 text-sm font-semibold opacity-70">
                            <Settings className="w-4 h-4" />
                            Parameters
                        </div>

                        {/* Model Dropdown */}
                        <Autocomplete
                            value={selectedModel.label}
                            onChange={(e, newVal) => setSelectedModel({ label: newVal.label, value: newVal.value })}
                            disablePortal
                            className=''
                            options={models}
                            fullWidth
                            renderInput={(params) => <TextField {...params} label="Model" />}
                        />

                        {/* Style Dropdown */}
                        <Autocomplete
                            value={style}
                            onChange={(e, newVal) => setStyle(newVal.label)}
                            disablePortal
                            className=''
                            options={imageStyles.map(style => ({ label: style, value: style }))}
                            fullWidth
                            renderInput={(params) => <TextField {...params} label="Style" />}
                        />

                        {/* Image Count Dropdown */}
                        <Autocomplete
                            value={imageCount}
                            onChange={(e, newVal) => setImageCount(newVal)}
                            disablePortal
                            className=''
                            options={[1, 2, 3, 5]}
                            getOptionLabel={(option) => option.toString()}   // ✅ fix
                            fullWidth
                            renderInput={(params) => <TextField {...params} label="Image Count" />}
                        />

                        <FormControlLabel className='ml-1!' control={<Switch size='small' checked={publish} onChange={(e) => setPublish(e.target.checked)} />} label="Make this image Public" />

                    </div>

                    {/* Resolution Grid */}
                    {
                        selectedModel.value === "huggingface" && (

                            <div className="space-y-2">

                                <label className="text-xs font-medium opacity-60">Resolution</label>

                                <div className="flex items-center gap-3 mt-2">

                                    {imageRatios.map((ratio, index) => (

                                        <div key={index} onClick={() => setSelectedRatio(ratio.value)} className={`${selectedRatio === ratio.value ? "text-blue-400 bg-blue-50 dark:bg-transparent dark:brightness-125 border-blue-400" : "border-[#e5e7eb] dark:border-gray-400 bg-white dark:bg-dark-primary hover:bg-[#f8fafc] dark:hover:bg-transparent dark:hover:brightness-110"} rounded-xs min-h-15 min-w-14.5 flex flex-col grow-0 shrink-0 basis-0 items-center justify-center border  hover:border-blue-400 px-1 py-2 cursor-pointer`}>
                                            <div className='h-6 mb-1.5 flex items-center justify-center'>
                                                <div className={`${ratio.size} border-2 ${selectedRatio === ratio.value ? "bg-blue-400 border-blue-400" : "border-[#9ca3af] dark:border-gray-300 bg-transparent"} `}></div>
                                            </div>
                                            <span className={`${selectedRatio === ratio.value ? "text-blue-400" : "text-[#6b7280] dark:text-white"} text-[11px] font-semibold`}>{ratio.value}</span>
                                        </div>

                                    ))}

                                </div>

                            </div>

                        )
                    }

                    <Button
                        startIcon={<FaImage className='w-5' />}
                        loading={loading}
                        // onClick={generateImage}
                        onClick={generateImageUsingHuggingFace}
                        loadingIndicator={<PiSpinner className='text-xl animate-spin' />}
                        fullWidth
                        loadingPosition='start'
                        variant='contained'
                        className=' py-3! rounded-lg!'
                    >
                        Generate Image
                    </Button>
                </div>


                {/* RIGHT COLUMN: Output Preview */}
                <div className={`w-full lg:w-6/11 p-6 rounded-2xl border shadow-sm h-full flex flex-col dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

                    <h2 className="text-lg font-bold mb-4">Generated Image</h2>

                    <div className={`rounded-xl border-2 border-dashed relative h-full flex flex-col items-center justify-start p-8 border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-dark-primary`}>

                        {/* {loading ? (
                            <div className="text-center flex items-center justify-center flex-col aspect-square w-full space-y-4">
                                <div className="relative w-16 h-16 mx-auto">
                                    <Loader2 className={`w-16 h-16 animate-spin text-[#695cfe]`} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold">Generating your image...</h3>
                                    <p className="text-sm opacity-60">This may take a few moments</p>
                                </div>
                            </div>
                        ) : ( */}
                        {
                            content.length > 0
                                ?
                                <div className='h-full w-full flex flex-col'>

                                    {content.map((image, index) => (

                                        <div key={index} className='relative mt-3 w-full group overflow-hidden '>

                                            <div className='absolute right-4 top-4 translate-x-30 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-2'>

                                                <button className="bg-white/20 backdrop-blur-lg border border-white/20 shadow-lg text-white font-semibold p-3 rounded-full cursor-pointer hover:bg-white/30 transition duration-300">
                                                    <MdShare />
                                                </button>

                                                <button onClick={() => downloadImage(image)} className="bg-white/20 backdrop-blur-lg border border-white/20 shadow-lg text-white font-semibold p-3 rounded-full cursor-pointer hover:bg-white/30 transition duration-300">
                                                    <FaDownload />
                                                </button>

                                            </div>

                                            <img src={image} alt="Generated" className="w-full object-top object-contain" />

                                        </div>

                                    ))
                                    }

                                </div>
                                :
                                <div className="flex flex-col items-center aspect-square w-full justify-center h-full opacity-40">
                                    <ImageIcon className="w-16 h-16 mb-4" />
                                    <p>No image generated yet</p>
                                </div>
                        }
                        {/* )} */}

                        {/* Progress Bar (Visible only when generating) */}
                        {loading && (
                            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-b-xl overflow-hidden">
                                <div className={`h-full w-1/3 bg-[#695cfe] animate-[loading_2s_ease-in-out_infinite]`} />
                            </div>
                        )}
                    </div>

                </div>

            </div>

        </div>
    );
};

export default GenerateImages;