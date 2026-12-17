import React, { useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { LogOut, Menu, MoonStar, Sun, X } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { Protect, SignIn, useClerk, useUser, UserButton } from '@clerk/clerk-react'
import { AppContext } from '../context/AppContext'
import { useContext } from 'react'

const Layout = () => {

    const button = useRef(null)

    const { isDarkMode, setIsDarkMode, toggleDarkMode } = useContext(AppContext);

    const navigate = useNavigate()
    const [sideBar, setSideBar] = useState(false)
    const { user } = useUser()
    const { signOut, openUserProfile } = useClerk()

    const handleModeChange = () => {

        setIsDarkMode(!isDarkMode);
        if (document.documentElement.classList.contains("dark")) {
            document.documentElement.classList.remove("dark")
        } else {
            document.documentElement.classList.add("dark")
        }
        
    }

    const openMenu = () => {
        console.log(button.current)
        button.current?.click()
    }

    return user ? (

        <div className='flex flex-col items-start justify-start h-screen'>

            <nav className='w-full px-8 min-h-14 flex items-center justify-between shadow-lg shadow-white! border-b dark:bg-dark-primary border-gray-200 dark:border-gray-800'>

                <img src={assets.logo} className='cursor-pointer w-32 sm:w-44' alt="" onClick={() => navigate("/")} />
                {
                    sideBar
                        ? <X onClick={() => setSideBar(false)} className='w-6 h-6 text-gray-600 sm:hidden' />
                        : <Menu onClick={() => setSideBar(true)} className='w-6 h-6 text-gray-600 sm:hidden' />
                }

                <div className="p-4 px-7 flex gap-4">

                    <button
                        onClick={toggleDarkMode}
                        className='text-gray-500 dark:text-white border border-gray-300 dark:border-transparent bg-white/10 hover:outline-2  hover:outline-gray-400 dark:hover:outline-white duration-100 cursor-pointer rounded-full h-8 w-8 flex items-center justify-center'
                    >
                        <MoonStar size={18} className={`absolute duration-500 ${isDarkMode ? " scale-100 opacity-100 rotate-360" : "opacity-0 rotate-180"}`} />
                        <Sun size={18} className={`absolute duration-500 ${!isDarkMode ? "scale-100 opacity-100 rotate-0" : "opacity-0 rotate-180"}`} />
                    </button>

                    <div className='flex gap-2 items-center cursor-pointer'>

                        {/* <img src={user.imageUrl} className='w-8 rounded-full' alt="" /> */}

                        <UserButton />

                        <div onClick={() => document.querySelector(".cl-userButtonTrigger")?.click()}>
                            <h1 className='text-sm font-medium dark:text-white'>{user.fullName}</h1>
                            <p className='text-xs text-gray-500 dark:text-gray-300'>
                                <Protect plan="premium" fallback="Free" >Premium</Protect> Plan
                            </p>
                        </div>

                    </div>

                    {/* <LogOut onClick={signOut} className='w-4.5 text-gray-400 hover:text-gray-700 transition cursor-pointer' /> */}

                </div>

            </nav>

            <div className='flex-1 w-full flex h-[calc(100vh-64px)]'>

                <Sidebar sidebar={sideBar} setSidebar={setSideBar} />

                <div className='flex-1 bg-gray-50 dark:bg-dark-secondary dark:text-white h-full overflow-y-auto'>
                    <Outlet />
                </div>

            </div>

        </div>
    ) : (
        <div className='flex items-center justify-center h-screen'>
            <SignIn />
        </div>
    )
}

export default Layout
