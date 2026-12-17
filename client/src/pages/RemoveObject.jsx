import { useAuth } from '@clerk/clerk-react'
import { CheckCircle, CloudUpload, Download, Eraser, Share, Sparkles, X } from 'lucide-react'
import React, { useState } from 'react'
import axios from "axios"
import {toast} from 'react-toastify'
import { useRef } from 'react'
import { MdCloudUpload } from "react-icons/md";
import { FaDownload, FaScissors } from "react-icons/fa6";
import { TextField } from '@mui/material'

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3001"

const RemoveObject = () => {

    // const [image, setImage] = useState("")
    const [input, setInput] = useState("")
    const [editedImage, setEditedImage] = useState("")
    const [selectedImage, setSelectedImage] = useState(null);
    const fileInputRef = useRef(null);
    const [showResult, setShowResult] = useState(false)
    const [isDragging, setIsDragging] = useState(false);
    const [currentTab, setCurrentTab] = useState("original")
    const [isGenerating, setIsGenerating] = useState(false)

    const { getToken } = useAuth()

    const handleRemoveBackground = async (e) => {

        e.preventDefault()

        setShowResult(true)
        setCurrentTab("removed-bg")
        setIsGenerating(true)

        try {

            const token = await getToken();

            const formData = new FormData();
            formData.append('image', selectedImage);
            formData.append('object', input);

            const response = await axios.post("/api/ai/remove-image-object", formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            console.log(response.data)

            if (response.data.success) {
                setEditedImage(response.data.image)
            } else {
                toast.error(response.data.message || "Error in Remove Object")
                setShowResult(false)
            }


        } catch (error) {

            console.log(error)
            toast.error(error.message || "Error in Remove Object")

        } finally {

            setIsGenerating(false)
            setCurrentTab("removed-bg")

        }

    }

    const reset = () => {
        setSelectedImage(null)
        setEditedImage(null)
        setIsGenerating(false);
        setCurrentTab("original")
    }

    const downloadImage = async () => {

        if (!editedImage) return;

        try {

            // Fetch the image as a blob (binary data)
            const response = await fetch(editedImage);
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
            // alert("Failed to download image. Try right-clicking and 'Save Image As'.");

        }

    };


    // 2. Function to simulate a click on the hidden input
    const handleBoxClick = () => {
        fileInputRef.current.click();
    };

    const removeFile = (e) => {
        e.stopPropagation(); // Prevent triggering the drop zone click
        setSelectedImage("");
        if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
    };

    // 3. Function to handle when a user actually picks a file
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedImage(file);
            // You can also upload to your backend here
            console.log("Selected file:", file.name);
        }
    };

    const onDragOver = (event) => {
        event.preventDefault();
        setIsDragging(true);
    };

    // 3. Handle Drag Leave (Reset style)
    const onDragLeave = (event) => {
        event.preventDefault();
        setIsDragging(false);
    };

    // 4. Handle Drop (Capture file)
    const onDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);

        // Access the files from 'dataTransfer'
        if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
            setSelectedImage(event.dataTransfer.files[0]);
            // Clear the input ref so you can re-select the same file if needed
            fileInputRef.current.files = event.dataTransfer.files;
        }
    };

    return (

        <div className="bg-gray-100 dark:bg-dark-secondary overflow-y-auto flex items-center h-full justify-start flex-col p-4">

            <h1 className='text-4xl font-semibold mt-4' >Object Remover</h1>

            <div className={`bg-white dark:text-white dark:bg-[#191B1F] rounded-2xl ${!selectedImage ? "mt-10" : "mt-2"} shadow-xl border w-full border-gray-200 dark:border-gray-700 max-w-2xl mx-auto`}>

                <div className="p-6 md:p-8">

                    {/* Upload Area */}
                    {!showResult
                        ?
                        <div>

                            <TextField
                                variant='outlined'
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                fullWidth
                                multiline
                                placeholder='e.g., watch or spoon, Only single object name'
                                rows={4}
                                autoComplete="off"
                                label={"Describe object name to remove"}
                            />

                            <div
                                id="dropzone"
                                onClick={handleBoxClick}
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onDrop={onDrop}
                                className={`upload-area group mt-4 dark:text-white ${isDragging ? 'border-[#059669] bg-[#f0fdf4]' : selectedImage ? 'border-[#009b69] bg-[#f0fdf4]' : 'border-[#d1d5db] dark:border-gray-700 bg-white dark:bg-[#1F2324]'} transition-all duration-300 ease-in-out border-2 border-dashed hover:border-[#059669] hover:bg-[#f0fdf4] hue-rotate-70 dark:hover:bg-[#1F2324] rounded-xl p-8 md:p-10 text-center cursor-pointer`}
                            >
                                <div id="upload-prompt">

                                    <div className={`w-16 h-16 ${selectedImage ? "bg-green-100" : "bg-green-50"} group-hover:bg-green-100 duration-300 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4`}>
                                        {selectedImage
                                            ?
                                            <CheckCircle className='text-2xl' />
                                            :
                                            <MdCloudUpload className='text-2xl' />
                                        }
                                    </div>

                                    {selectedImage && (
                                        <button
                                            onClick={removeFile}
                                            className="absolute cursor-pointer top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-500 transition-colors"
                                        >
                                            <X size={20} />
                                        </button>
                                    )}

                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{selectedImage ? "Image Selected" : "Upload an Image"}</h3>

                                    <p className="text-gray-500 dark:text-gray-400 mb-6">{selectedImage ? selectedImage?.name : "Drag & drop or click to choose a file"}</p>

                                    {/* {!selectedImage && */}
                                    <button disabled={selectedImage ? true : false} className="bg-green-600 disabled:bg-[#E0E0E0] disabled:text-[#A6A8AB] disabled:hover:scale-100 disabled:cursor-not-allowed hover:bg-green-700 text-white cursor-pointer font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105">
                                        {selectedImage ? "Image Ready" : "Upload Image"}
                                    </button>
                                    {/* } */}

                                    <p className="text-xs text-gray-400 mt-4">Supported formats: JPG, PNG, WEBP (Max 10MB)</p>

                                </div>

                                <input type="file" id="fileInput" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

                            </div>

                            <button onClick={handleRemoveBackground} className='w-full p-3 flex items-center justify-center rounded-md mt-5 gap-4 bg-linear-to-bl gradient-btn hover:scale-105 duration-300 hover:brightness-110 text-white text-md cursor-pointer font-semibold'>
                                <FaScissors />
                                Remove Object
                            </button>

                        </div>

                        :

                        // {/* Result Area (Hidden by default) */}
                        <div id="result-area" className="">

                            {/* Tabs Navigation */}
                            <div className="flex justify-center mb-8">

                                <div className="tabs-container bg-[#f3f4f6] dark:bg-[#292D30] p-1 rounded-xl inline-flex gap-1">

                                    <button id="tab-original" onClick={() => setCurrentTab("original")} className={`tab-btn cursor-pointer py-2 px-6 font-semibold text-sm transition-all duration-200 rounded-lg ${currentTab === "original" ? "bg-white dark:bg-[#191B1F] text-[#111827] dark:text-white shadow-sm" : "bg-transparent hover:text-black dark:hover:text-gray-200 text-[#4b5563] dark:text-gray-300"} focus:outline-none`}>
                                        Original
                                    </button>

                                    <button id="tab-removed" onClick={() => setCurrentTab("removed-bg")} className={`tab-btn cursor-pointer py-2 px-6 font-semibold text-sm transition-all duration-200 rounded-lg ${currentTab === "removed-bg" ? "bg-white dark:bg-[#191B1F] text-[#111827] dark:text-white shadow-sm" : "bg-transparent hover:text-black dark:hover:text-gray-200 text-[#4b5563] dark:text-gray-300"} focus:outline-none`}>
                                        Removed Background
                                    </button>

                                </div>

                            </div>

                            <div className="mb-8 max-w-2xl mx-auto">

                                {currentTab === "original"
                                    ? (
                                        // Original Image Content 

                                        <div id="content-original" className="preview-box h-100 max-h-[50vh] p-4 w-full transition-opacity duration-300 ease-in rounded-lg overflow-hidden bg-gray-100 dark:bg-dark-box-bg flex items-center justify-center">

                                            <img id="original-preview" src={URL.createObjectURL(selectedImage)} alt="Original" className="max-w-full max-h-full object-contain" />

                                        </div>
                                    ) : (

                                        // Result Image Content 
                                        <div id="content-removed" className="preview-box checkerboard-bg p-4 h-100 max-h-[50vh] w-full transition-opacity duration-300 ease-in rounded-lg overflow-hidden flex items-center justify-center relative">

                                            {
                                                editedImage && (
                                                    <img id="result-preview" src={editedImage} alt="Result" className="max-w-full max-h-full object-contain " />
                                                )
                                            }

                                            {/* Loading Overlay */}

                                            {
                                                isGenerating && (
                                                    <div id="loading-overlay" className="absolute inset-0 bg-white opacity-80 flex flex-col items-center justify-center ">
                                                        <div className="loading-spinner mb-4"></div>
                                                        <p className="text-gray-600 font-medium">Removing background...</p>
                                                    </div>
                                                )
                                            }

                                        </div>
                                    )

                                }

                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                                {
                                    editedImage && (
                                        <button onClick={downloadImage} id="download-btn" className="w-full cursor-pointer sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-10 rounded-full flex items-center justify-center transition-colors">
                                            <FaDownload className='mr-2' />
                                            Download
                                        </button>
                                    )
                                }
                                {
                                    !editedImage && (
                                        <button onClick={reset} id="reset-btn" className="w-full cursor-pointer sm:w-auto bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-10 rounded-full transition-colors">
                                            Upload New
                                        </button>
                                    )
                                }
                            </div>
                        </div>
                    }

                </div>

            </div>

        </div>

    )

}

export default RemoveObject