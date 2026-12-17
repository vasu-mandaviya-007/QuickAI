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


import React, { useEffect, useState } from 'react';
import axios from "axios";
import {
    LayoutDashboard,
    LogOut,
    Search,
    ChevronRight,
    Moon,
    Sun,
    WandSparkles,
    NotebookPen,
    Image,
    Eraser,
    Scissors,
    FileUser,
    Users,
    Zap
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3001"


const Sidebar = () => {

    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);

    const { user } = useUser();

    const menuItems = [
        { to: "/ai", icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: "/ai/write-article", icon: <WandSparkles size={20} />, label: 'Write Article', active: true },
        { to: "/ai/blog-titles", icon: <NotebookPen size={20} />, label: 'Blog Title' },
        { to: "/ai/generate-images", icon: <Image size={20} />, label: 'Generate Image' },
        { to: "/ai/remove-background", icon: <Eraser size={20} />, label: 'Remove Background' },
        { to: "/ai/remove-object", icon: <Scissors size={20} />, label: 'Remove Object' },
        { to: "/ai/review-resume", icon: <FileUser size={20} />, label: 'Review Resume' },
        { to: "/ai/community", icon: <Users size={20} />, label: 'Community' },
    ];

    const [credits, setCredits] = useState(0);
    const [plan, setPlan] = useState("")

    const { getToken } = useAuth();

    const loadCredits = async () => {

        const token = await getToken();
        const res = await axios.post("/api/user/user-plan", {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        console.log(res.data.freeUsage);
        setCredits(res.data.freeUsage);
        setPlan(res.data.plan);

    };

    useEffect(() => {

        loadCredits();

    }, []);

    return (

        <div className={`${isDarkMode ? 'dark' : ''} flex`}>

            <aside className={` ${isCollapsed ? 'w-20' : 'w-70'}  ${isDarkMode ? 'bg-[#18191a] text-white' : 'bg-white text-gray-600'} h-full p-4 transition-all duration-300 relative border-r ${isDarkMode ? 'border-gray-800' : 'border-gray-200'} flex flex-col`}>

                {/* Toggle Button */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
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
                <nav className="flex-1 space-y-2">

                    {menuItems.map((item, index) => (

                        // <div>
                        <NavLink
                            key={index}
                            to={item.to}
                            end={item.to === '/ai'}
                            // onClick={() => setSidebar(false)}
                            // className={({ isActive }) => `px-3.5 py-2.5 flex items-center gap-3 rounded ${isActive ? 'bg-linear-to-r from-[#3C81F6] to-[#9234EA] text-white' : ''}`}
                            className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${isActive ? 'bg-linear-to-t  from-[#695cfe] to-[rgb(93_135_255)] text-white' : isDarkMode ? 'hover:bg-[#242526]' : 'hover:bg-[#f6f5ff]'}`}
                        >
                            <div className="min-w-5">{item.icon}</div>
                            <span className={`text-sm font-medium transition-opacity duration-200 text-nowrap ${isCollapsed ? 'opacity-0 pointer-events-none -z-10 absolute' : 'opacity-100 relative z-0 pointer-events-auto'}`}>{item.label}</span>

                        </NavLink>

                        // <div key={index} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${item.active ? 'bg-[#695cfe] text-white' : isDarkMode ? 'hover:bg-[#242526]' : 'hover:bg-[#f6f5ff]'}`}>
                        // </div>
                        // </div>

                    ))}

                </nav>

                {/* Bottom Section */}
                <div className="mt-auto py-3 px-4 bg-gray-100 rounded-md space-y-2 flex flex-col items-center border-t border-gray-200 dark:border-gray-800">

                    <h3 className='font-medium text-[15px]'> {credits} / 10 Free Generations</h3>

                    <div className='progress-bar overflow-hidden mt-2 w-full h-2.5 bg-gray-300 rounded-full'>
                        <div className={`h-full rounded-full bg-green-500 w-[${credits / 10 * 100}%]`} ></div>
                    </div>

                    <button className='mt-2 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-md py-2 cursor-pointer w-full flex items-center justify-center gap-2 text-center text-white font-semibold '>
                        Upgrade
                        <Zap fill='white' size={16} />
                    </button>

                    {/* <div className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer ${isDarkMode ? 'hover:bg-[#242526]' : 'hover:bg-[#f6f5ff]'}`}>

                        <LogOut size={20} className="min-w-5" />
                        {!isCollapsed && <span className="text-sm font-medium">Logout</span>}

                    </div> */}

                    {/* Theme Toggle */}
                    {/* <div className={`flex items-center justify-between p-3 rounded-lg ${isDarkMode ? 'bg-[#242526]' : 'bg-[#f6f5ff]'}`}>

                        <div className="flex items-center gap-3">

                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                            {!isCollapsed && (
                                <span className="text-sm font-medium text-nowrap">
                                    {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                                </span>
                            )}

                        </div>

                        <div onClick={() => setIsDarkMode(!isDarkMode)} className={` w-10 h-5 rounded-full relative cursor-pointer transition-colors ${isDarkMode ? 'bg-[#695cfe]' : 'bg-gray-300'}`}>
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} />
                        </div>

                    </div> */}

                </div>

            </aside>

        </div>
    );
};

export default Sidebar;