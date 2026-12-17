import React from 'react'
import { assets } from '../assets/assets'

const dummyTestimonialData = [
    {
        image: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200",
        name: 'John Doe',
        title: 'Marketing Director, TechCorp',
        content: 'ContentAI has revolutionized our content workflow. The quality of the articles is outstanding, and it saves us hours of work every week.',
        rating: 4,
    },
    {
        image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
        name: 'Jane Smith',
        title: 'Content Creator, TechCorp',
        content: 'ContentAI has made our content creation process effortless. The AI tools have helped us produce high-quality content faster than ever before.',
        rating: 5,
    },
    {
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop",
        name: 'David Lee',
        title: 'Content Writer, TechCorp',
        content: 'ContentAI has transformed our content creation process. The AI tools have helped us produce high-quality content faster than ever before.',
        rating: 4,
    },
]

const Testimonial = () => {

    return (

        <div className='px-4 sm:px-20 xl:px-32 py-24'>
            <div className='text-center'>
                <h2 className='text-slate-700 text-[42px] font-semibold'>Loved by Creators</h2>
                <p className='text-gray-500 max-w-lg mx-auto'>Don't just take our word for it. Here's what our users are saying.</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 mt-20 pt-14">

                {
                    dummyTestimonialData.map((testimonial, index) => (

                        <div key={index} className="text-sm w-80 border border-gray-200 pb-6 rounded-lg bg-white shadow-[0px_4px_15px_0px] shadow-black/5">

                            <div className="flex flex-col items-center px-5 py-4 relative">
                                <img className="h-24 w-24 absolute -top-14 rounded-full" src={testimonial.image} alt={testimonial.name} />
                                <div className="pt-8 text-center">
                                    <h1 className="text-lg font-medium text-gray-800">{testimonial.name}</h1>
                                    <p className="text-gray-800/80">{testimonial.title}</p>
                                </div>
                            </div>

                            <p className="text-gray-500 px-6 text-center">{testimonial.content}</p>

                            <div className="flex justify-center pt-4">

                                <div className="flex gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <img key={i} src={i < testimonial.rating ? assets.star_icon : assets.star_dull_icon} alt="star" className="w-4 h-4" />
                                    ))}
                                </div>

                            </div>

                        </div>

                    ))
                }

            </div>

        </div>
    )
}

export default Testimonial
