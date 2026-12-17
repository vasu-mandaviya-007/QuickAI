import React, { useEffect, useState } from 'react'
import { dummyCreationData } from '../assets/assets'
import { Gem, Sparkles } from 'lucide-react'
import { Protect } from '@clerk/clerk-react'
import CreationItem from '../components/CreationItem'

const Dashboard = () => {

    const [creations, setCreations] = useState([])

    const getDashboardData = async () => {
        setCreations(dummyCreationData) 
    }

    useEffect(() => {
        getDashboardData()
    }, [])

    return (

        <div className="h-full overflow-y-auto p-10">

            <div className="flex justify-start gap-4 flex-wrap">

                {/* Total Creations Card */}
                <div className="flex justify-between items-center shadow-sm shadow-white/20 w-72 py-5 px-6 bg-white/50 dark:bg-dark-box-bg rounded-xl border border-gray-200 dark:border-gray-950">
                    <div className="text-slate-600 dark:text-white">
                        <p className="text-sm">Total Creations</p>
                        <h2 className="text-xl font-semibold">{creations.length}</h2>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-linear-to-br from-[#3588F2] to-[#0BB0D7] text-white flex justify-center items-center">
                        <Sparkles className='w-5 text-white' />
                    </div>
                </div>

                {/* Active Plan Card */}
                <div className="flex justify-between items-center shadow-sm shadow-white/20 w-72 py-5 px-6 bg-white/50 dark:bg-dark-box-bg rounded-xl border border-gray-200 dark:border-gray-950">
                    <div className="text-slate-600 dark:text-white">
                        <p className="text-sm">Active Plan</p>
                        <h2 className='text-xl font-semibold'>
                            <Protect plan="premium" fallback="Free" >Premium</Protect>
                        </h2>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-linear-to-br from-[#FF61C5] to-[#9353EE] text-white flex justify-center items-center">
                        <Gem className='w-5 text-white' />
                    </div>
                </div>

            </div>

            <div className="space-y-3">
                <p className=" mt-6 mb-4">Recent Creations</p>

                {
                    creations.map((item) => <CreationItem key={item.id} item={item} />)
                }

            </div>

        </div>

    )

}

export default Dashboard
