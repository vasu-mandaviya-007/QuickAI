// import { Protect, useClerk, useUser } from '@clerk/clerk-react'
// import { Eraser, FileText, Hash, House, Image, LogOut, Scissors, SquarePen, Users } from 'lucide-react'
// import React from 'react'
// import { NavLink } from 'react-router-dom'

// const navItems = [
//     { label: "Dashbord", Icon: House, to: "/ai" },
//     { label: "Write Article", Icon: SquarePen, to: "/ai/write-article" },
//     { label: "Blog Titles", Icon: Hash, to: "/ai/blog-titles" },
//     { label: "Generate Images", Icon: Image, to: "/ai/generate-images" },
//     { label: "Remove Background", Icon: Eraser, to: "/ai/remove-background" },
//     { label: "Remove Object", Icon: Scissors, to: "/ai/remove-object" },
//     { label: "Review Resume", Icon: FileText, to: "/ai/review-resume" },
//     { label: "Community", Icon: Users, to: "/ai/community" },
// ]

// const Sidebar = ({ sidebar, setSidebar }) => {

//     const { user } = useUser()
//     const { signOut, openUserProfile } = useClerk()

//     return (

//         <div className={`${sidebar ? "translate-x-0" : "max-sm:translate-x-full"} w-70 bg-white border-r border-gray-200 flex flex-col justify-between items-center max-sm:absolute top-14 bottom-0 z-10  max-sm:-translate-x-full transition-all duration-300 ease-in-out`}>

//             <div className='my-7 w-full'>

//                 <img src={user.imageUrl} alt="User Avatar" className='w-13 rounded-full mx-auto' />
//                 <h1 className='mt-1 text-center'>{user.fullName}</h1>

//                 <div className='px-6 mt-5 text-sm text-gray-600 font-medium'>
//                     {navItems.map(({ to, label, Icon }) => (
//                         <NavLink
//                             key={to}
//                             to={to}
//                             end={to === '/ai'}
//                             onClick={() => setSidebar(false)}
//                             className={({ isActive }) => `px-3.5 py-2.5 flex items-center gap-3 rounded ${isActive ? 'bg-linear-to-r from-[#3C81F6] to-[#9234EA] text-white' : ''}`}
//                         >
//                             {({ isActive }) => (
//                                 <>
//                                     <Icon className={`w-4 h-4 ${isActive ? "text-white" : ''} `} />
//                                     {label}
//                                 </>
//                             )}
//                         </NavLink>
//                     ))}
//                 </div>

//             </div>

//             <div className="w-full border-t border-gray-200 p-4 px-7 flex items-center justify-between">
//                 <div onClick={openUserProfile} className='flex gap-2 items-center cursor-pointer'>
//                     <img src={user.imageUrl} className='w-8 rounded-full' alt="" />
//                     <div>
//                         <h1 className='text-sm font-medium'>{user.fullName}</h1>
//                         <p className='text-xs text-gray-500'>
//                             <Protect plan="premium" fallback="Free" >Premium</Protect> Plan
//                         </p>
//                     </div>
//                 </div>
//                 <LogOut onClick={signOut} className='w-4.5 text-gray-400 hover:text-gray-700 transition cursor-pointer' />
//             </div>

//         </div>

//     )

// }

// export default Sidebar


import React, { useContext, useEffect, useState } from 'react';
import axios from "axios";
import {
    LayoutDashboard,
    ChevronRight,
    WandSparkles,
    NotebookPen,
    Image,
    Eraser,
    Scissors,
    FileUser,
    Users,
    Zap
} from 'lucide-react';
import { IoMdImages } from "react-icons/io";
import { NavLink } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { AppContext } from '../context/AppContext';
import { Tooltip } from '@mui/material';
import { FaCode, FaFileAudio, FaImage, FaVideo } from 'react-icons/fa6';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3001"


const Sidebar = () => {

    const { plan, credits } = useContext(AppContext);

    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {

        localStorage.getItem("isCollapsed") === "true" ? setIsCollapsed(true) : setIsCollapsed(false);

    }, []);

    const toggleCollapse = () => {
        setIsCollapsed(prev => {
            const newState = !prev;
            localStorage.setItem("isCollapsed", newState);
            return newState;
        });
    }

    const menuItems = [
        { to: "/ai", icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: "/ai/write-article", icon: <WandSparkles size={20} />, label: 'Write Article', active: true },
        { to: "/ai/blog-titles", icon: <NotebookPen size={20} />, label: 'Blog Title' },
        { to: "/ai/generate-images", icon: <FaImage className='w-5' />, label: 'Generate Image' },
        { to: "/ai/generate-speech", icon: <FaFileAudio className='w-5' />, label: 'Generate Speech' },
        // { to: "/ai/image/galary", icon: <IoMdImages className='w-5 text-lg' />, label: 'Image Gallery' },
        // { to: "/ai/generate-video", icon: <FaVideo className='w-5' />, label: 'Generate Video' },
        { to: "/ai/generate-code", icon: <FaCode size={20} />, label: 'Generate Code' },
        { to: "/ai/remove-background", icon: <Eraser size={20} />, label: 'Remove Background' },
        { to: "/ai/remove-object", icon: <Scissors size={20} />, label: 'Remove Object' },
        { to: "/ai/review-resume", icon: <FileUser size={20} />, label: 'Review Resume' },
        { to: "/ai/community", icon: <Users size={20} />, label: 'Community' },
    ];

    return (

        <div className={`flex`}>

            <aside className={` ${isCollapsed ? 'w-20' : 'w-70'} bg-white text-gray-600 dark:bg-dark-primary dark:text-white h-full p-4 transition-all duration-300 relative border-r dark:border-gray-800 border-gray-200 flex flex-col`}>

                {/* Toggle Button */}
                <button
                    onClick={toggleCollapse}
                    className={` absolute -right-3 cursor-pointer top-10 w-6 h-6 rounded-full  bg-[#695cfe] text-white flex items-center justify-center transition-transform duration-300 z-50 ${isCollapsed ? '' : 'rotate-180'}`}
                >
                    <ChevronRight size={14} />
                </button>

                {/* Header / Logo */}
                <div className="flex items-center gap-3 mb-8 overflow-hidden">
                    <div className="min-w-10 h-10 bg-[#695cfe] rounded-lg flex items-center justify-center text-white font-bold">
                        CL
                    </div>
                    {!isCollapsed && (
                        <div className="whitespace-nowrap">
                            <h1 className="font-semibold text-sm">Codinglab</h1>
                            <p className="text-xs opacity-60">Web developer</p>
                        </div>
                    )}
                </div>

                {/* Search Bar */}
                {/* <div className={`flex items-center gap-2 p-2 rounded-lg mb-4 ${isDarkMode ? 'bg-[#242526]' : 'bg-[#f6f5ff]'}`}>

                    <Search size={20} className="min-w-5" />

                    {!isCollapsed && (
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-transparent outline-none text-sm w-full"
                        />
                    )}

                </div> */}

                {/* Navigation Links */}
                <nav className="flex-1 space-y-2 overflow-scroll hide-scrollbar">

                    {menuItems.map((item, index) => (

                        // <div>
                        <NavLink
                            key={index}
                            to={item.to}
                            end={item.to === '/ai'}
                            // onClick={() => setSidebar(false)}
                            // className={({ isActive }) => `px-3.5 py-2.5 flex items-center gap-3 rounded ${isActive ? 'bg-linear-to-r from-[#3C81F6] to-[#9234EA] text-white' : ''}`}
                            className={({ isActive }) => `flex items-center rounded-lg cursor-pointer transition-colors ${isActive ? 'bg-linear-to-t  from-[#695cfe] to-[rgb(93_135_255)] text-white' : 'hover:bg-[#f6f5ff] dark:hover:bg-[#2b2c2d]'}`}
                        >
                            {
                                isCollapsed
                                    ?
                                    <Tooltip title={item.label} placement='right' arrow>
                                        <div className='p-3 flex items-center gap-3'>
                                            <div className="min-w-5">{item.icon}</div>
                                            <span className={`text-sm font-medium transition-all duration-500 ease-in-out text-nowrap ${isCollapsed ? 'opacity-0 scale-0 pointer-events-none -z-10 absolute' : 'opacity-100 scale-100 relative z-0 pointer-events-auto'}`}>{item.label}</span>
                                        </div>
                                    </Tooltip>
                                    :
                                    <div className='p-3 flex items-center gap-3'>
                                        <div className="min-w-5">{item.icon}</div>
                                        <span className={`text-sm font-medium transition-opacity duration-200 text-nowrap ${isCollapsed ? 'opacity-0 pointer-events-none -z-10 absolute' : 'opacity-100 relative z-0 pointer-events-auto'}`}>{item.label}</span>
                                    </div>
                            }

                        </NavLink>

                        // <div key={index} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${item.active ? 'bg-[#695cfe] text-white' : isDarkMode ? 'hover:bg-[#242526]' : 'hover:bg-[#f6f5ff]'}`}>
                        // </div>
                        // </div>

                    ))}

                </nav>

                {/* Bottom Section */}

                {
                    plan && plan === "free" &&
                    (

                        isCollapsed
                            ?
                            (
                                <Tooltip title={"Upgrade"} placement='right' arrow>
                                    <button className='mt-2 transition-all duration-300 max-w-15 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-md aspect-square cursor-pointer w-full flex items-center justify-center gap-2 text-center text-white font-semibold '>
                                        <Zap fill='white' size={16} />
                                    </button>
                                </Tooltip>
                            )
                            :
                            (

                                <div className="mt-auto py-3 px-4 bg-gray-100 dark:bg-dark-box-bg rounded-md space-y-2 flex flex-col items-center border-t border-gray-200 dark:border-gray-800">

                                    <h3 className='font-medium text-[15px] text-nowrap'> {credits} / 10 Free Generations</h3>

                                    <div className='progress-bar overflow-hidden mt-2 w-full h-2.5 bg-gray-300 rounded-full'>
                                        <div className={`h-full rounded-full bg-green-500`} style={{ width: `${credits / 10 * 100}%` }}></div>
                                    </div>

                                    <button className='mt-2 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-md py-2 cursor-pointer w-full flex items-center justify-center gap-2 text-center text-white font-semibold '>
                                        Upgrade
                                        {plan}
                                        <Zap fill='white' size={16} />
                                    </button>

                                </div>
                            )
                    )

                }

            </aside>

        </div>
    );
};

export default Sidebar;