import { ArrowLeft, Edit, Info, NotepadText, Sparkles } from 'lucide-react'
import React, { useContext, useEffect, useRef, useState } from 'react'
import axios from "axios";
import { toast } from 'react-toastify';
import Markdown from 'react-markdown';
import { useAuth } from '@clerk/clerk-react';
import { motion, AnimatePresence } from "framer-motion";
import { AppContext } from '../context/AppContext';
import { Autocomplete, Button, TextField } from "@mui/material"

// Icons
import { PiSpinner } from "react-icons/pi";
import { FiCheck, FiEdit } from "react-icons/fi"
import { IoIosCopy } from "react-icons/io";

import DownloadMenu from '../components/DownloadMenu';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3001"

const languages = [
    { label: "English", value: "en" },
    { label: "Hindi", value: "hi" },
    { label: "Spanish", value: "es" },
    { label: "Mandarin Chinese", value: "zh" },
    { label: "Arabic", value: "ar" },
    { label: "Bengali", value: "bn" },
    { label: "Portuguese", value: "pt" },
    { label: "Russian", value: "ru" },
    { label: "Japanese", value: "ja" },
    { label: "Punjabi", value: "pa" },
    { label: "German", value: "de" },
    { label: "Javanese", value: "jv" },
    { label: "Korean", value: "ko" },
    { label: "French", value: "fr" },
    { label: "Telugu", value: "te" },
    { label: "Marathi", value: "mr" },
    { label: "Turkish", value: "tr" },
    { label: "Tamil", value: "ta" },
    { label: "Vietnamese", value: "vi" },
    { label: "Urdu", value: "ur" },
    { label: "Italian", value: "it" },
    { label: "Thai", value: "th" },
    { label: "Gujarati", value: "gu" },
    { label: "Persian (Farsi)", value: "fa" },
    { label: "Polish", value: "pl" },
    { label: "Ukrainian", value: "uk" },
    { label: "Malay", value: "ms" },
    { label: "Dutch", value: "nl" },
    { label: "Greek", value: "el" },
    { label: "Hebrew", value: "he" },
    { label: "Swedish", value: "sv" },
    { label: "Czech", value: "cs" },
    { label: "Romanian", value: "ro" },
    { label: "Hungarian", value: "hu" },
    { label: "Danish", value: "da" },
    { label: "Finnish", value: "fi" },
    { label: "Norwegian", value: "no" },
    { label: "Slovak", value: "sk" },
    { label: "Indonesian", value: "id" },
    { label: "Filipino", value: "tl" },
    { label: "Swahili", value: "sw" },
    { label: "Afrikaans", value: "af" },
    { label: "Serbian", value: "sr" },
    { label: "Croatian", value: "hr" },
    { label: "Bulgarian", value: "bg" },
    { label: "Lithuanian", value: "lt" },
    { label: "Latvian", value: "lv" },
    { label: "Estonian", value: "et" },
    { label: "Slovenian", value: "sl" },
    { label: "Icelandic", value: "is" }
];

const writingTone = ["Professional", "Casual", "Friendly", "Persuasive", "Informative", "Inspirational"]

const WriteArticle = () => {

    const { plan, credits, setCredits } = useContext(AppContext);

    const outputRef = useRef(null)

    const resultRef = useRef();

    useEffect(() => {
        console.log(plan);
    }, [plan])

    const articleLength = [
        { length: 800, text: 'Short (500-800 words)' },
        { length: 1200, text: 'Medium (800-1200 words)' },
        { length: 1600, text: 'Long (1200+ words)' }
    ]

    const [selectedLength, setSelectedLength] = useState(articleLength[0].length);
    const [input, setInput] = useState("")
    const [selectedLanguage, setSelectedLanguage] = useState(languages[0].label);
    const [selectedTone, setSelectedTone] = useState(writingTone[0])

    const [loading, setLoading] = useState(false)

    const [content, setContent] = useState("")
    const [wordCount, setWordCount] = useState(0)

    const [tab, setTab] = useState("form");
    const [direction, setDirection] = useState(1);

    const { getToken } = useAuth();

    const [isCopied, setIsCopied] = useState(false)

    // 📋 COPY
    const handleCopyText = async () => {
        try {
            // Grabs the clean, readable text without HTML tags or Markdown symbols
            const textToCopy = resultRef.current.innerText;

            // Writes it to the user's clipboard
            await navigator.clipboard.writeText(textToCopy);

            // Show "Copied!" feedback
            setIsCopied(true);

            // Reset the button text after 2 seconds
            setTimeout(() => setIsCopied(false), 2000);

        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    const onSubmitHandler = async (e) => {

        e.preventDefault()

        try {

            setLoading(true);
            setDirection(1);
            setTab("result");
            setContent("");

            const token = await getToken()

            const res = await fetch("http://localhost:3001/api/ai/generate-article", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,   // ✅ send token
                },
                body: JSON.stringify({
                    topic: input,
                    length: selectedLength.length,
                    language: selectedLanguage,
                    tone: selectedTone
                }),
            });

            const reader = res.body.getReader();
            const decoder = new TextDecoder("utf-8");

            let done = false;

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;

                const chunk = decoder.decode(value);
                setContent((prev) => prev + chunk);
            }
            // setLoading(false);

        } catch (error) {

            toast.error(error.message || "Error generating article")
            console.error("Error generating article:", error)

        } finally {

            setTimeout(() => {
                setLoading(false)
            }, 3000);

        }

        console.log(input)
        console.log(selectedLength)
        console.log(selectedLanguage)
        console.log(selectedTone)

    }




    useEffect(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [content]);


    const printDetails = () => {
        setLoading(true)
        console.log(input)
        console.log(selectedLength)
        console.log(selectedLanguage)
        console.log(selectedTone)
    }

    useEffect(() => {

        if (content) {

            if (content.trim() === "") {
                setWordCount(0)
            } else {
                const words = content.trim().split(/\s+/)
                const filteredWords = words.filter(word => word.length > 0)
                setWordCount(filteredWords.length)
            }

        }

    }, [content])


    const goBack = () => {
        setDirection(-1); // reverse
        setTab("form");
    };

    const variants = {
        enter: (direction) => ({
            y: direction > 0 ? 200 : -200,
            opacity: 0,
        }),
        center: {
            y: 0,
            opacity: 1,
        },
        exit: (direction) => ({
            y: direction > 0 ? -200 : 200,
            opacity: 0,
        }),
    };


    // return (

    //     <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">

    //         <form onSubmit={onSubmitHandler} className="w-full p-4 bg-white rounded-lg border border-gray-200">

    //             <div className="flex items-center gap-3">
    //                 <Sparkles className='w-6 text-[#4A7AFF]' />
    //                 <h1 className="text-xl font-semibold">Article Configuration</h1>
    //             </div>

    //             <p className="mt-6 text-sm font-medium">Article Topic</p>

    //             <input
    //                 type="text"
    //                 value={input}
    //                 onChange={(e) => setInput(e.target.value)}
    //                 placeholder="The future of artificial intelligence is..."
    //                 className="w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300"
    //                 required
    //             />

    //             <p className="mt-4 text-sm font-medium">Article Length</p>

    //             <div className="mt-3 flex gap-3 flex-wrap sm:max-w-9/11">

    //                 {articleLength.map((item, index) => (

    //                     <span
    //                         onClick={() => setSelectedLength(item)}
    //                         key={index}
    //                         className={`${selectedLength.text === item.text ? "bg-blue-50 text-blue-700" : "text-gray-500 border-gray-300"} text-xs px-4 py-1  border rounded-full cursor-pointer`}
    //                     >
    //                         {item.text}
    //                     </span>

    //                 ))}

    //             </div>

    //             <br />

    //             <button disabled={loading} className="w-full flex justify-center items-center gap-2 bg-linear-to-r from-[#226BFF] to-[#65ADFF] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer">
    //                 {
    //                     loading
    //                         ? <span className="w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin"></span>
    //                         : <Edit className='w-5' />
    //                 }
    //                 Generate article
    //             </button>

    //         </form>

    //         <div className="w-full  p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96">

    //             <div className="flex items-center gap-3 relative">
    //                 <Edit className='w-5 h-5 text-[#4A7AFF]' />
    //                 <h1 className="text-xl font-semibold">Article Configuration</h1>
    //                 {
    //                     content && (
    //                         <span className="absolute right-4 top-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{wordCount} words</span>
    //                     )
    //                 }

    //             </div>

    //             {!content
    //                 ? (

    //                     <div className="flex-1 flex justify-center items-center">
    //                         <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
    //                             <Edit className='w-9 h-9' />
    //                             <p>Enter a topic and click “Generate article ” to get started</p>
    //                         </div>
    //                     </div>
    //                 )
    //                 : (
    //                     <div className='mt-3 px-4 h-full overflow-y-scroll text-sm text-slate-600'>
    //                         <div className='reset-tw'>
    //                             <Markdown>
    //                                 {content}
    //                             </Markdown>
    //                         </div>
    //                     </div>
    //                 )
    //             }

    //         </div>

    //     </div>

    // )

    return (

        <AnimatePresence custom={direction} mode="wait">

            <motion.div
                key={tab}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4 }}
                className="h-full overflow-y-auto p-6 flex items-start flex-wrap gap-4 text-slate-700"
            >

                {tab === "form" ? (

                    <form onSubmit={onSubmitHandler} className="w-full p-8 rounded-lg dark:bg-dark-primary bg-white shadow-lg border border-gray-200 dark:border-none dark:text-white">

                        <div className="flex items-center gap-3 relative">
                            <Sparkles className='w-6 text-[#4A7AFF]' />
                            <h1 className="text-xl font-semibold">Article Configuration</h1>
                            {
                                content && (
                                    <button
                                        type='button'
                                        onClick={() => { setDirection(1), setTab("result") }}
                                        className="px-5 py-1.5 bg-gray-700 hover:bg-black text-white absolute right-0 top-0 flex items-center gap-2 cursor-pointer rounded-md"
                                    >
                                        <NotepadText size={16} /> Generated Article
                                    </button>
                                )
                            }
                        </div>

                        {/* Step 1: Article Topic */}

                        <div className={`mt-12 flex w-full gap-4`}>

                            <TextField
                                variant='outlined'
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                fullWidth
                                autoComplete="off"
                                label={"Article Topic"}
                            />

                            <Autocomplete
                                value={selectedLanguage}
                                onChange={(e, newVal) => setSelectedLanguage(newVal.label)}
                                disablePortal
                                options={languages}
                                fullWidth
                                renderInput={(params) => <TextField {...params} label="Language" />}
                            />

                        </div>



                        {/* Step 2: Article Size */}
                        <div className="space-y-4 mt-10">

                            <p className="text-sm font-semibold">Article Length & Structure</p>

                            <div className="flex justify-between flex-wrap gap-4">

                                {articleLength.map((option, index) => (

                                    <div
                                        key={index}
                                        onClick={() => setSelectedLength(option.length)}
                                        className={`flex-1 flex items-center gap-3 p-4 py-3.5 min-w-fit rounded-md border-2 cursor-pointer transition-all bg-white dark:bg-dark-input ${selectedLength === option.length ? 'border-blue-300 shadow-[0_0_0_4px_rgba(13,110,253,0.20)]' : `border-gray-200 dark:border-[rgb(255_255_255/23%)] hover:border-[#695cfe]/50`}`}
                                    >

                                        <div className={` w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedLength === option.length ? 'border-[#695cfe] bg-[#695cfe]' : 'border-gray-300'} `}>
                                            {selectedLength === option.length && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                        </div>
                                        <span className="text-sm font-medium text-nowrap">{option.text}</span>

                                    </div>

                                ))}

                            </div>

                        </div>


                        {/* Step 3: Article Tone */}
                        <div className="space-y-4 mt-12">

                            <Autocomplete
                                value={selectedTone}
                                onChange={(e, newVal) => setSelectedTone(newVal)}
                                options={writingTone}
                                disablePortal
                                fullWidth
                                renderInput={(params) => <TextField {...params} label="Tone" />}
                            />

                        </div>


                        <Button
                            startIcon={<FiEdit className='w-5' />}
                            loading={loading}
                            loadingIndicator={<PiSpinner className='text-xl animate-spin' />}
                            fullWidth
                            loadingPosition='start'
                            variant='contained'
                            className='mt-10! py-3!'
                            type='submit'
                        >
                            Generate Article
                        </Button>

                    </form>
                ) : (
                    <div className="relative w-full p-8 bg-white dark:bg-dark-primary rounded-lg flex flex-col  min-h-96 h-full">

                        <div className="flex items-center gap-3 relative">
                            <Edit className='w-7 h-7 text-[#4A7AFF]' />
                            <h1 className="text-2xl font-bold dark:text-white">Article Configuration</h1>

                            {
                                content && (
                                    <span className="absolute right-4 top-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{wordCount} words</span>
                                )
                            }

                        </div>



                        {

                            !content

                                ? loading && (

                                    <div className='mt-10 px-4'>
                                        {/* <p className='h-5 w-5 bg-white animate-[scale_1s_ease-in-out_infinite] rounded-full'></p> */}
                                        <div className="flex gap-1">
                                            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></div>
                                        </div>
                                    </div>

                                ) : (

                                    <div ref={resultRef} className='mt-10 px-4 py-4 mb-8 h-full overflow-y-auto text-sm text-slate-600'>
                                        <div className='prose prose-indigo dark:prose-invert max-w-none'>
                                            <Markdown>
                                                {content}
                                            </Markdown>
                                            <div ref={outputRef}></div>
                                        </div>
                                    </div>

                                )
                        }

                        <div className='w-full border-t border-t-gray-300 dark:border-t-gray-700 absolute bottom-0 left-0 flex justify-between p-2 px-2 items-center'>

                            {/* <GoDownload className='text-lg' /> */}
                            <div className='relative'>
                                <DownloadMenu article={content} topic={input} />
                            </div>

                            <div>
                                <Button variant='outlined' className='mr-4!' onClick={goBack}>Back</Button>
                                <Button variant='contained' loading={isCopied} loadingPosition='start' loadingIndicator={<FiCheck className='text-lg' />} onClick={handleCopyText} startIcon={<IoIosCopy />} >{isCopied ? "Copied!" : "Copy"}</Button>
                            </div>

                        </div>

                    </div>
                )}

            </motion.div>
        </AnimatePresence>

        // </div>
    )

}

export default WriteArticle
