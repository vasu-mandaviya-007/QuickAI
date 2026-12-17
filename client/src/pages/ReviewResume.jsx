import { useAuth } from '@clerk/clerk-react'
import axios from 'axios'
import { FileText, Sparkles } from 'lucide-react'
import React, { useState } from 'react'
import {toast} from 'react-toastify'
import Markdown from 'react-markdown'

const ReviewResume = () => {

    const [input, setInput] = useState("")
    const [content, setContent] = useState("")

    const { getToken } = useAuth()

    const onSubmitHandler = async (e) => {

        e.preventDefault()

        try {

            const token = await getToken();

            const formData = new FormData();
            formData.append('resume', input);

            const response = await axios.post(`/api/ai/resume-review`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            setContent(response.data.content)
            console.log(response.data.content)

        } catch (error) {

            console.log(error)
            toast.error(error.message || "Error in Remove image background")

        }

    }

    return (

        <div className="h-full overflow-y-auto p-6 flex items-start flex-wrap gap-4 text-slate-700">

            <form onSubmit={onSubmitHandler} className="w-full p-4 bg-white rounded-lg border border-gray-200">

                <div className="flex items-center gap-3">
                    <Sparkles className='w-6 text-[#00DA83]' />
                    <h1 className="text-xl font-semibold">Resume Review</h1>
                </div>

                <p className="mt-6 text-sm font-medium">Upload Resume</p>

                <input
                    accept="application/pdf"
                    onChange={(e) => setInput(e.target.files[0])}
                    className="w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300 text-gray-600"
                    required=""
                    type="file"
                />

                <p className="text-xs text-gray-500 font-light mt-1">Supports PDF resume only.</p>

                <button
                    className="w-full flex justify-center items-center gap-2 bg-linear-to-r from-[#00DA83] to-[#009BB3] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer"
                >
                    <FileText className='w-5 h-5' />
                    Review Resume
                </button>

            </form>

            <div className="w-full p-10 bg-white rounded-lg flex  flex-col border border-gray-200 ">
                <div className="flex items-center gap-3">
                    <FileText className='w-7 h-7 text-[#00DA83]' />
                    <h1 className="text-2xl font-semibold">Analysis Results</h1>
                </div>
                {
                    content
                        ?
                        <div className='h-full w-full mt-10'>
                            <div className='prose prose-indigo dark:prose-invert max-w-none'>
                                <Markdown>
                                    {content}
                                </Markdown>
                            </div>
                        </div>
                        :
                        <div className="flex justify-center items-center">
                            <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
                                <FileText className='w-9 h-9 text-gray-400' />
                                <p>Upload a resume and click "Review Resume" to get started</p>
                            </div>
                        </div>
                }
            </div>
        </div>
    )
}

export default ReviewResume
