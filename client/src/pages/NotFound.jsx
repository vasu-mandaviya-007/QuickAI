import React from 'react'

const NotFound = () => {

    return (

        <div className="flex flex-col items-center dark:bg-black bg-white h-screen justify-center text-sm max-md:px-4">

            <h1 className="text-8xl md:text-9xl font-bold text-indigo-500">404</h1>

            <div className="h-1 w-16 rounded bg-indigo-500 my-5 md:my-7"></div>

            <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">Page Not Found</p>

            <p className="text-sm md:text-base mt-4 text-gray-500 dark:text-gray-400 max-w-md text-center">The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</p>

            <div className="flex items-center gap-4 mt-6">
                <a href="#" className="group flex items-center gap-1 bg-gray-800 dark:bg-white dark:text-black hover:bg-black dark:hover:bg-white font-semibold px-7 py-2.5 text-white rounded-md active:scale-95 transition-all">
                    Back to Home
                    <svg className="group-hover:translate-x-0.5 stroke-white dark:stroke-black transition" width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.583 11h12.833m0 0L11 4.584M17.416 11 11 17.417" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
                
                <a href="#" className="border border-gray-300 dark:text-white px-7 py-2.5 text-gray-800 rounded-md active:scale-95 transition-all">
                    Contact support
                </a>
            </div>
        </div>

    )

}

export default NotFound;
