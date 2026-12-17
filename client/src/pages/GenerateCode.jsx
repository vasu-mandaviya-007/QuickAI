import { ImSpinner3 } from "react-icons/im";
import React, { useState } from 'react';

import { toast } from "react-toastify"
import { useAuth } from "@clerk/clerk-react"
import { Fab } from '@mui/material';

// Import icons
import { FaAngleDown, FaArrowUp, FaCode } from 'react-icons/fa6';
import { CgAttachment } from "react-icons/cg";

import ReactMarkdown from 'react-markdown';
import { CodeBlock } from '../components/CodeBlock';
import { useRef } from 'react';
import { useEffect } from 'react';

// import geminiLogo from "../assets/gemini.svg"
import googleLogo from "../assets/google.png"
import deepeekLogo from "../assets/deepseek.png"
import metaLogo from "../assets/meta.png"

const models = [
    { name: "meta/llama-3.1-8b-instruct", value: "meta/llama-3.1-8b-instruct", icon: metaLogo },
    { name: "deepseek/deepseek-v3.2", value: "deepseek/deepseek-v3.2", icon: deepeekLogo },
    { name: "deepseek-ai/deepseek-v3.2", value: "deepseek-ai/deepseek-v3.2", icon: deepeekLogo },
    { name: "google/gemma-7b", value: "google/gemma-7b", icon: googleLogo },
    { name: "google/gemma-2-27b-it", value: "google/gemma-2-27b-it", icon: googleLogo },
    { name: "microsoft/phi-4-mini-instruct", value: "microsoft/phi-4-mini-instruct", icon: googleLogo },
]

const GenerateCode = () => {

    const [prompt, setPrompt] = useState("");
    const [result, setResult] = useState("")
    const [selectedModel, setSelectedModel] = useState(models[0]);
    const [attachedCodeText, setAttachedCodeText] = useState("")
    const [attachedMediaBase64, setAttachedMediaBase64] = useState(null)

    const outputRef = useRef(null)

    const { getToken } = useAuth();

    const [showMenu, setShowMenu] = useState(false);
    const [loading, setLoading] = useState(false);

    const generateCode = async () => {

        setLoading(true)

        setResult("")

        try {

            const token = await getToken()

            const finalPrompt = prompt + attachedCodeText;

            const response = await fetch('http://localhost:3001/api/ai/generate-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ prompt: finalPrompt, model: selectedModel.name, media: attachedMediaBase64 }),
            });

            // if (!response.ok) throw new Error("Network response was not ok");

            // Set up the stream reader
            console.log(response.body)
            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let done = false;

            // Loop through the stream until it's finished
            while (!done) {
                const { value, done: readerDone } = await reader.read();
                done = readerDone;

                if (value) {
                    // Decode the raw bytes into a string
                    const chunk = decoder.decode(value, { stream: true });

                    // Split the chunk by double newlines (SSE format)
                    const lines = chunk.split('\n\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6); // Remove 'data: ' prefix

                            if (data === '[DONE]') break; // End of stream

                            try {
                                const parsed = JSON.parse(data);
                                if (parsed.text) {
                                    // Append the new text to the existing state
                                    setResult((prev) => prev + parsed.text);
                                } else if (parsed.error) {
                                    console.error(parsed.error);
                                }
                            } catch (e) {
                                // Ignore incomplete JSON chunks (happens rarely during stream buffering)
                            }
                        }
                    }
                }
            }

        } catch (error) {

            console.log(error)
            toast.error("Error While Generate Code")

        } finally {
            setLoading(false)
        }

    }

    // useEffect(() => {

    //     outputRef.current?.scrollIntoView({ behavior: "smooth" });

    // }, [result]);

    const takeFileInput = () => {

        const fileInput = document.createElement("input");

        fileInput.type = "file";

        fileInput.accept = ".js,.py,.html,.css,.cpp,.c,.txt,.md,.json"; // Accept common code file types

        fileInput.click();

        fileInput.onchange = (e) => {

            const file = e.target.files[0];

            if (file) {

                const fileExtension = file.name.split('.').pop().toLowerCase();

                const textBasedExtensions = ['js', 'py', 'html', 'css', 'cpp', 'c', 'txt', 'md', 'json'];

                const reader = new FileReader();

                if (textBasedExtensions.includes(fileExtension)) {

                    reader.readAsText(file);

                    reader.onload = (e) => {

                        const fileContent = e.target.result;
                        setAttachedCodeText(`\n\n--- ATTACHED FILE: ${file.name} ---\n\`\`\`${fileExtension}\n${fileContent}\n\`\`\``);

                    }

                } else {
                    toast.error("Unsupported file type. Please upload a code file.")
                }

            }
        }

    }

    return (

        // <div className={`min-h-full p-6 bg-[#f4f7fe] dark:bg-dark-secondary transition-colors h-full overflow-auto font-sans`}>

        //     <div className="max-w-6xl mx-auto flex flex-col gap-6 ">

        //         {/* LEFT COLUMN: Inputs */}
        //         <div className={`w-full p-6 rounded-lg h-fit border shadow-sm flex flex-col gap-6 dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

        //             {/* Header */}
        //             <div className="flex items-center gap-2 pb-2">
        //                 <Sparkles className={`w-5 h-5 text-[#695cfe]`} />
        //                 <h2 className="text-xl font-bold">Create Image</h2>
        //             </div>

        //             <TextField
        //                 variant='outlined'
        //                 value={prompt}
        //                 onChange={(e) => setPrompt(e.target.value)}
        //                 fullWidth
        //                 multiline
        //                 rows={4}
        //                 autoComplete="off"
        //                 label={"Ask QuickAI"}
        //             />

        //             <Button
        //                 startIcon={<FaCode className='w-5' />}
        //                 loading={loading}
        //                 onClick={generateCode}
        //                 loadingIndicator={<PiSpinner className='text-xl animate-spin' />}
        //                 fullWidth
        //                 loadingPosition='start'
        //                 variant='contained'
        //                 className=' py-3! rounded-lg!'
        //             >
        //                 Generate Code
        //             </Button>
        //         </div>


        //         {/* RIGHT COLUMN: Output Preview */}
        //         <div className={`w-full p-6 rounded-2xl border shadow-sm h-full flex flex-col dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

        //             <h2 className="text-lg font-bold mb-4">Generated Code</h2>

        //             <div className={`rounded-xl border-2 border-dashed relative h-full flex flex-col items-center justify-start p-8 border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-dark-primary`}>

        //                 {
        //                     result
        //                         ?
        //                         <div className='prose prose-indigo code-block w-full dark:prose-invert max-w-none'>
        //                             <ReactMarkdown
        //                                 components={{
        //                                     code({ node, inline, className, children, ...props }) {
        //                                         const match = /language-(\w+)/.exec(className || '')
        //                                         const codeString = String(children).replace(/\n$/, '')
        //                                         return !inline && match ? (
        //                                             <CodeBlock language={match[1]} value={codeString} />
        //                                         ) : (
        //                                             <code className={className} {...props}>
        //                                                 {children}
        //                                             </code>
        //                                         )
        //                                     }
        //                                 }}
        //                             >
        //                                 {result || ""}
        //                             </ReactMarkdown>
        //                             <div ref={outputRef}></div>
        //                         </div>
        //                         :
        //                         <div className='flex flex-col items-center justify-center gap-4'>

        //                             <FaCode className='w-10 h-10 text-gray-400' />
        //                             <p className='text-sm text-gray-500 dark:text-gray-400'>Your generated code will appear here</p>

        //                         </div>

        //                 }


        //             </div>

        //         </div>

        //     </div>

        // </div>

        <div className={`min-h-full p-6 bg-[#f4f7fe] dark:bg-dark-secondary transition-colors h-full overflow-auto font-sans`}>

            <div className="max-w-6xl mx-auto flex flex-col gap-6 ">

                {/* LEFT COLUMN: Inputs */}
                <div className={`w-full px-6 pt-6 pb-4 rounded-xl h-fit border shadow-sm flex flex-col gap-3 dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

                    <textarea rows={2} value={prompt} type="text" onChange={(e) => setPrompt(e.target.value)} placeholder='Ask Anything to QuickAI' className='border-none outline-none resize-none' />

                    <div className='flex justify-between items-center'>

                        <div className='flex items-center gap-3 relative'>

                            <div style={{ display: showMenu ? "flex" : "none" }} onClick={() => setShowMenu(false)} className='fixed w-full h-full z-2 left-0 top-0'></div>

                            <button onClick={takeFileInput} className='border border-gray-400 text-black/70 dark:text-white/80 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-[rgb(255_255_255/8%)] p-2 cursor-pointer rounded-lg '>
                                <CgAttachment className='' />
                            </button>

                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="flex items-center justify-center dark:bg-dark-box-bg dark:text-white dark:border-gray-600 dark:hover:bg-dark-box-bg dark:hover:contrast-110 cursor-pointer disabled:cursor-not-allowed gap-2 transition-all text-xs border border-gray-300 hover:bg-gray-50 text-gray-500 disabled:text-f-text-quaternary rounded-lg py-2 px-3 font-semibold whitespace-nowrap min-w-max shrink-0"
                            >
                                <img src={selectedModel.icon} className="inline-flex justify-center items-center i-com--logo-gemini size-4.5" />
                                <span>{selectedModel.name}</span>
                                <FaAngleDown className={`mr-2 ${showMenu ? "rotate-180" : ""} transition-transform duration-300`} />
                            </button>

                            <div style={{ backgroundImage: "linear-gradient(rgba(255, 255, 255, 0.051), rgba(255, 255, 255, 0.051))" }} className={` ${showMenu ? "opacity-100 translate-y-0 z-10 pointer-events-auto" : "opacity-0 translate-y-5 -z-10 pointer-events-none"} duration-300 absolute bg-white dark:bg-[#121212] text-black w-94 overflow-hidden rounded-lg left-0 top-[120%] border border-gray-300 dark:border-gray-800 shadow-2xl `}>

                                <div className='flex flex-col items-center text-[13px] text-gray-700 dark:text-white/90 p-1 '>

                                    {
                                        models.map((model, index) => (

                                            <button
                                                key={index}
                                                onClick={() => { setSelectedModel(model); setShowMenu(false); }}
                                                className="flex cursor-pointer items-center hover:bg-gray-100 dark:hover:bg-[rgb(255_255_255/8%)] w-full gap-3 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800"
                                            >
                                                {/* <FaUser className='text-gray-700 text-base' /> */}
                                                <img src={model.icon} className="inline-flex justify-center items-center size-4.5" />
                                                <span className='font-medium'>{model.name}</span>
                                            </button>

                                        ))
                                    }


                                </div>

                            </div>

                        </div>

                        <Fab onClick={generateCode} disabled={loading} color="primary" size='small' aria-label="add">
                            {
                                loading
                                    ? <ImSpinner3 className="text-2xl text-gray-400 animate-spin" />
                                    : <FaArrowUp />
                            }
                        </Fab>

                    </div>

                </div>


                {/* RIGHT COLUMN: Output Preview */}
                <div className={`w-full p-6 rounded-2xl border shadow-sm h-full flex flex-col dark:bg-[#242526] dark:border-gray-700 dark:text-white bg-white border-gray-200 text-gray-800`}>

                    <h2 className="text-lg font-bold mb-4">Generated Code</h2>

                    <div className={`rounded-xl border-2 border-dashed relative h-full flex flex-col items-center justify-start p-8 border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-dark-primary`}>

                        {
                            result
                                ?
                                <div className='prose prose-indigo code-block w-full dark:prose-invert max-w-none'>
                                    <ReactMarkdown
                                        components={{ 
                                            code({ node, inline, className, children, ...props }) {
                                                const match = /language-(\w+)/.exec(className || '')
                                                const codeString = String(children).replace(/\n$/, '')
                                                return !inline && match ? (
                                                    <CodeBlock language={match[1]} value={codeString} />
                                                ) : (
                                                    <code className={className} {...props}>
                                                        {children}
                                                    </code>
                                                )
                                            }
                                        }}
                                    >
                                        {result || ""}
                                    </ReactMarkdown>
                                    <div ref={outputRef}></div> 
                                </div>
                                :
                                <div className='flex flex-col items-center justify-center gap-4'>

                                    <FaCode className='w-10 h-10 text-gray-400' />
                                    <p className='text-sm text-gray-500 dark:text-gray-400'>Your generated code will appear here</p>

                                </div>

                        }


                    </div>

                </div>

            </div>

        </div>
    );
};

export default GenerateCode;