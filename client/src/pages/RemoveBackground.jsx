import { useAuth } from '@clerk/clerk-react'
import { ArrowRight, CheckCircle, CloudUpload, Download, Eraser, Share, Sparkles } from 'lucide-react'
import React, { useState } from 'react'
import axios from "axios"
import {toast} from 'react-toastify'
import { useRef } from 'react'
import { MdCloudUpload } from "react-icons/md";
import { FaArrowRight, FaDownload, FaEraser, FaImage } from "react-icons/fa6";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3001"

const models = [
    { name: "Cloudinary", description: "Standard image quality, ideal for everyday generation" },
    { name: "Clipdrop by Jasper.ai", description: "Advanced text rendering, precise editing controls, and superior image quality with enhanced detail." }
]

const RemoveBackground = () => {

    // const [image, setImage] = useState("")
    const [editedImage, setEditedImage] = useState("")
    const [step, setStep] = useState(2)
    const [selectedModel, setSelectedModel] = useState("Cloudinary")
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [currentTab, setCurrentTab] = useState("original")
    const [isGenerating, setIsGenerating] = useState(false)

    const { getToken } = useAuth()

    const handleRemoveBackground = async (e) => {

        e.preventDefault()

        setCurrentTab("removed-bg")
        setIsGenerating(true)

        try {

            const token = await getToken();

            const formData = new FormData();
            formData.append('image', selectedFile);

            const response = await axios.post(`/api/ai/${selectedModel === "Cloudinary" ? "remove-image-background" : "clipdrop-remove-image-background"}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            setEditedImage(response.data.image)
            console.log(response.data.image)

        } catch (error) {

            console.log(error)
            toast.error(error.message || "Error in Remove image background")

        } finally {

            setIsGenerating(false)
            setCurrentTab("removed-bg")

        }

    }

    const reset = () => {
        setSelectedFile(null)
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

    // 3. Function to handle when a user actually picks a file
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            setStep(2)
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
            setSelectedFile(event.dataTransfer.files[0]);
            setStep(2)
            // Clear the input ref so you can re-select the same file if needed
            fileInputRef.current.files = event.dataTransfer.files;
        }
    };

    return (

        <div className="bg-gray-100 dark:bg-dark-secondary flex items-center h-full justify-start flex-col p-4">

            <h1 className='text-4xl font-semibold mt-4' >Background Remover</h1>

            <div className={`bg-white dark:bg-[#191B1F] rounded-2xl ${!selectedFile ? "mt-10" : "mt-2"} shadow-xl border w-full border-gray-200 dark:border-gray-700 overflow-hidden max-w-2xl mx-auto`}>

                <div className="p-6 md:p-8">

                    {/* Upload Area */}
                    {
                        !selectedFile 
                            ?
                            <div
                                id="dropzone"
                                onClick={handleBoxClick}
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onDrop={onDrop}
                                className={`upload-area group dark:text-white ${isDragging ? 'border-[#059669] bg-[#f0fdf4]' : selectedFile ? 'border-[#009b69] bg-[#f0fdf4]' : 'border-[#d1d5db] dark:border-gray-700 bg-white dark:bg-[#1F2324]'} transition-all duration-300 ease-in-out border-2 border-dashed hover:border-[#059669] hover:bg-[#f0fdf4] hue-rotate-70 dark:hover:bg-[#1F2324] rounded-xl p-8 md:p-10 text-center cursor-pointer`}
                            >
                                <div id="upload-prompt">

                                    <div className="w-16 h-16 bg-green-50 group-hover:bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        {/* <MdCloudUpload className='text-2xl' /> */}
                                        <FaImage className='text-2xl' />
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Upload an Image</h3>

                                    <p className="text-gray-500 dark:text-gray-400 mb-6">Drag &amp; drop or click to choose a file</p>

                                    <button className="bg-green-600 hover:bg-green-700 text-white cursor-pointer font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105">
                                        Upload Image
                                    </button>

                                    <p className="text-xs text-gray-400 mt-4">Supported formats: JPG, PNG, WEBP (Max 10MB)</p>

                                </div>

                                <input type="file" id="fileInput" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

                            </div>

                            :

                            step === 2

                                ?

                                <div>

                                    <div className="flex items-center gap-2 text-sm font-semibold opacity-70">
                                        Model
                                    </div>


                                    <div className='flex flex-col gap-4 mt-4'>
                                        {
                                            models.map((model, index) => (

                                                <label key={index} className={`flex items-start cursor-pointer p-3 border ${selectedModel === model.name ? "border-blue-500" : "border-gray-200"} rounded-lg hover:border-blue-500 transition-colors`}>

                                                    <input type="radio" onChange={() => setSelectedModel(model.name)} name="imageEditModel" value="nano-banana-edit" className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 mt-1" checked={selectedModel === model.name} />

                                                    <div className="ml-3">
                                                        <div className="text-sm font-medium text-gray-900">{model.name}</div>
                                                        <div className="text-xs text-gray-500 mt-1">{model.description}</div>
                                                    </div>

                                                </label>
                                            ))
                                        }
                                    </div>

                                    <div className='w-full flex items-center justify-center mt-6 gap-4'>
                                        <button onClick={() => setStep(3)} id="reset-btn" className="w-full text-white cursor-pointer flex items-center gap-2 sm:w-auto bg-linear-to-r from-indigo-500 via-blue-500 to-cyan-500 font-bold py-3 px-10 rounded-full transition-colors">
                                            Next
                                            <FaArrowRight className='h-5' />
                                        </button>
                                        <button onClick={reset} id="reset-btn" className="w-full cursor-pointer sm:w-auto bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-10 rounded-full transition-colors">
                                            Upload New
                                        </button>
                                    </div>

                                </div>

                                : step !== 1 &&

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

                                                    <img id="original-preview" src={URL.createObjectURL(selectedFile)} alt="Original" className="max-w-full max-h-full object-contain" />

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
                                            !editedImage && !isGenerating && (

                                                <button onClick={handleRemoveBackground} id="remove-btn" className="w-full cursor-pointer sm:w-auto bg-linear-to-r from-indigo-500 via-blue-500 to-cyan-500 text-white font-bold py-3 px-10 rounded-full flex items-center justify-center transition-all transform hover:scale-105">
                                                    <FaEraser className='mr-2 text-lg' />
                                                    Remove Background
                                                </button>
                                            )
                                        }
                                        {
                                            editedImage && (
                                                <button onClick={downloadImage} id="download-btn" className="w-full cursor-pointer sm:w-auto bg-linear-to-r from-indigo-500 via-blue-500 to-cyan-500 text-white font-bold py-3 px-10 rounded-full flex items-center justify-center transition-colors">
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

export default RemoveBackground
