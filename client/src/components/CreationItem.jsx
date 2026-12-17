import React, { useState } from 'react'
import Markdown from 'react-markdown'

const CreationItem = ({ item }) => {

    const [expanded, setExpanded] = useState(false)

    return (

        <div onClick={()=> setExpanded(!expanded)} className='py-4 px-6 max-w-5xl text-sm bg-white dark:bg-dark-box-bg border border-gray-200 dark:border-stone-950 rounded-lg cursor-pointer'>

            <div className='flex justify-between items-center gap-4'>
                <div className="">
                    <h2>{item.prompt}</h2>
                    <p className='text-gray-500 mt-1 dark:text-gray-400'>{item.type} - {new Date(item.created_at).toLocaleDateString()}</p>
                </div>
                <button className='bg-[#EFF6FF] dark:bg-dark-primary border border-[#BFDBFE] dark:border-gray-600  text-[#1E40AF] dark:text-white px-4 py-1 rounded-full'>{item.type}</button>
            </div>

            {
                expanded && (
                    <div>
                        {item.type === "image"
                            ? (
                                <div>
                                    <img src={item.content} alt="image" className='mt-3 w-full max-w-md' />
                                </div>
                            )
                            : (
                                <div className='mt-3 px-4 py-6 h-full border-t border-gray-700 overflow-y-scroll text-sm text-slate-700 dark:text-white/70'>
                                    <div className='prose prose-invert max-w-none'>
                                        <Markdown>{item.content}</Markdown>
                                    </div>
                                </div>
                            )
                        }
                    </div>
                )
            }

        </div>
    )
}

export default CreationItem
