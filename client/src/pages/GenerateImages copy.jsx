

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

const GenerateImages = ({ isDarkMode }) => {

    // State for form inputs
    const [selectedRes, setSelectedRes] = useState('1024x1024');

    const [prompt, setPrompt] = useState("");
    const [style, setStyle] = useState(imageStyles[0]);
    const [content, setContent] = useState([])
    const [publish, setPublish] = useState(false)
    const [imageCount, setImageCount] = useState(1);

    const { getToken } = useAuth();

    // State for generation process (simulating the loading state in your image)
    const [loading, setLoading] = useState(false);
    // const [ratio, setRatio] = useState()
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


    const generateImage = async () => {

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

        try {

            const token = await getToken()

            const response = await fetch("http://localhost:3001/api/ai/generate-huggingface-image", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    prompt,
                    style,
                    count: imageCount,
                    ratio: selectedRatio,
                    publish: publish
                })
            })

            // Open a reader to listen to the stream
            const data = await response.json();
            console.log(data)
            // const reader = response.body.getReader();
            // const decoder = new TextDecoder("utf-8");

            // while (true) {
            //     const { done, value } = await reader.read();

            //     // If the backend called res.end(), close the loop
            //     if (done) break;

            //     // Decode the chunk of data sent by Node
            //     const chunk = decoder.decode(value, { stream: true });

            //     // Split the chunk by the double newline we added in Node
            //     const lines = chunk.split("\n\n");

            //     for (const line of lines) {
            //         if (line.startsWith("data: ")) {
            //             // Remove the "data: " prefix to parse the JSON securely
            //             const data = JSON.parse(line.substring(6));

            //             if (data.imageUrl) {
            //                 // Add the new image to our array so it renders immediately!
            //                 setContent((prevImages) => [...prevImages, data.imageUrl]);
            //             } else if (data.error) {
            //                 console.error(data.error);
            //             }
            //         }
            //     }
            // }

            // setContent(response.data.image)
            // console.log(response.data)


            // if (response.data.success) {


            // setContent(response.data.image)
            // console.log(response.data.image)
            // } else {
            //     toast.error(response.data.message)
            // }

        } catch (error) {

            toast.error(error.message || "Error generating image")
            console.log(error)

        } finally {
            setLoading(false)
        }

    }


    return (

        <div className={`min-h-full p-6 bg-[#f4f7fe] dark:bg-dark-secondary transition-colors h-full overflow-auto font-sans`}>

            <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6 ">

                {/* LEFT COLUMN: Inputs */}
                <div className={`w-full lg:w-1/2 p-6 rounded-lg h-fit border shadow-sm flex flex-col gap-6 dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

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

                        {/* <div className="mt-6 mb-2 flex items-center gap-2">

                            <label className="relative cursor-pointer">

                                <input className="sr-only peer" type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />

                                <div className="w-9 h-5 bg-slate-300 rounded-full peer-checked:bg-green-500 transition">
                                </div>

                                <span className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition peer-checked:translate-x-4"></span>

                            </label>

                            <p className="text-sm">Make this image Public</p>

                        </div> */}

                        {/* Resolution Grid */}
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

                        {/* Quality Dropdown */}
                        {/* <div className="space-y-2">
                            <label className="text-xs font-medium opacity-60">Quality & Details</label>
                            <div className="relative">
                                <select
                                    value={quality}
                                    onChange={(e) => setQuality(e.target.value)}
                                    className={`w-full p-3 rounded-xl border appearance-none outline-none focus:border-[#695cfe] ${inputBg}`}
                                >
                                    <option>high quality, detailed</option>
                                    <option>standard</option>
                                    <option>low quality</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-3.5 w-4 h-4 opacity-50 pointer-events-none" />
                            </div>
                        </div> */}
                    </div>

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
                <div className={`w-full lg:w-1/2 p-6 rounded-2xl border shadow-sm h-full flex flex-col dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

                    <h2 className="text-lg font-bold mb-4">Generated Image</h2>

                    <div className={`rounded-xl border-2 border-dashed relative h-full flex flex-col items-center justify-start p-8 border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-dark-primary`}>

                        {loading ? (
                            <div className="text-center flex items-center justify-center flex-col aspect-square w-full space-y-4">
                                <div className="relative w-16 h-16 mx-auto">
                                    <Loader2 className={`w-16 h-16 animate-spin text-[#695cfe]`} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold">Generating your image...</h3>
                                    <p className="text-sm opacity-60">This may take a few moments</p>
                                </div>
                            </div>
                        ) : (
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
                        )}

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