import { Button, TextField } from '@mui/material'
import axios from 'axios'
import { Edit, Hash, Sparkles } from 'lucide-react'
import React, { useState } from 'react'
import { FaHashtag } from 'react-icons/fa6'
import { FiEdit } from 'react-icons/fi'
import { PiSpinner } from 'react-icons/pi'
import { useAuth } from '@clerk/clerk-react';


const BlogTitles = () => {

    const blogCategories = ["General", "Technology", "Business", "Health", "Lifestyle", "Education", "Travel", "Food"]

    const [selectedCategory, setSelectedCategory] = useState(blogCategories[0])
    const [input, setInput] = useState("")

    const { getToken } = useAuth();

    const onSubmitHandler = async (e) => {

        e.preventDefault()

        const token = await getToken();

        
        const response = await axios.post("/api/generate-title", { input, category: selectedCategory }, {
            headers: {
                "Authorization" : `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })

        response.

        setInput("")

    }

    return (

        <div className="h-full overflow-y-scroll p-6 flex items-start xl:flex-nowrap flex-wrap gap-4 text-slate-700">

            <form onSubmit={onSubmitHandler} className="w-full p-6 bg-white dark:bg-dark-primary dark:text-white rounded-lg border border-gray-200 dark:border-transparent">

                <div className="flex items-center gap-3">
                    <Sparkles className='w-6 text-[#8E37EB]' />
                    <h1 className="text-xl font-semibold">AI Title Generator</h1>
                </div>

                <TextField
                    variant='outlined'
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className='mt-10!'
                    fullWidth
                    autoComplete="off"
                    label={"The future of artificial intelligence is..."}
                />

                <p className="mt-8 text-sm font-medium">Category</p>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 flex-wrap text-center">

                    {blogCategories.map((item, index) => (

                        // <span
                        //     onClick={() => setSelectedCategory(item)}
                        //     key={index}
                        //     className={`${selectedCategory === item ? "bg-purple-50 text-purple-700" : "text-gray-500 border-gray-300"} text-xs px-4 py-1  border rounded-full cursor-pointer`}
                        // >
                        //     {item}
                        // </span>

                        <div
                            key={index}
                            onClick={() => setSelectedCategory(item)}
                            className={`flex-1 flex items-center gap-3 px-4 py-3 min-w-fit rounded-md border-2 cursor-pointer transition-all bg-white dark:bg-dark-input ${selectedCategory === item ? 'border-blue-300 shadow-[0_0_0_4px_rgba(13,110,253,0.20)]' : `border-gray-200 dark:border-[rgb(255_255_255/23%)] hover:border-[#695cfe]/50`}`}
                        >

                            <div className={` w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedCategory === item ? 'border-[#695cfe] bg-[#695cfe]' : 'border-gray-300'} `}>
                                {selectedCategory === item && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                            <span className="text-sm font-medium text-nowrap">{item}</span>

                        </div>

                    ))}

                </div>

                <br />

                {/* <button className="w-full flex justify-center items-center gap-2 bg-linear-to-r from-[#C341F6] to-[#8E37EB] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer">
                    <Hash className='w-5' />
                    Generate Title
                </button> */}


                <Button
                    startIcon={<FaHashtag className='w-5' />}
                    // loading={loading}
                    loadingIndicator={<PiSpinner className='text-xl animate-spin' />}
                    fullWidth
                    loadingPosition='start'
                    variant='contained'
                    className='my-5! py-3!'
                    type='submit'
                >
                    Generate Article
                </Button>

            </form>

            <div className="w-full p-4 bg-white dark:bg-dark-primary dark:text-white rounded-lg flex flex-col border border-gray-200 dark:border-transparent min-h-96 max-h-150">

                <div className="flex items-center gap-3">
                    <Hash className='w-5 h-5 text-[#8E37EB]' />
                    <h1 className="text-xl font-semibold">Generated titles</h1>
                </div>

                <div className="flex-1 flex justify-center items-center">
                    <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
                        <Hash className='w-9 h-9' />
                        <p>Enter a topic and click “Generated title” to get started</p>
                    </div>
                </div>

            </div>

        </div>

    )
}

export default BlogTitles
