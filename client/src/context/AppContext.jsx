import { useAuth } from "@clerk/clerk-react";
import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const AppContext = createContext();

const AppProvider = ({ children }) => {

    const [plan, setPlan] = useState(null);
    const [credits, setCredits] = useState(0);
    const [isDarkMode, setIsDarkMode] = useState(true)

    const { getToken } = useAuth();

    useEffect(() => {
        
        localStorage.getItem("theme") === "dark" ? setIsDarkMode(true) : setIsDarkMode(false);

        if (isDarkMode) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }

    }, [isDarkMode]);

    const toggleDarkMode = () => {
        setIsDarkMode(prev => {
            const newMode = !prev;
            localStorage.setItem("theme", newMode ? "dark" : "light");
            return newMode;
        });
    }

    const fetchUserPlan = async () => {

        try {

            const token = await getToken();
            const res = await axios.post("/api/user/user-plan", {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (res.data.success) {
                setPlan(res.data.plan);
                setCredits(res.data.freeUsage);
                // console.log("User plan:", res.data.plan, "Free usage:", res.data.freeUsage);
            }
        } catch (error) {
            console.error("Error fetching user plan:", error);
        }
    }

    useEffect(() => {

        fetchUserPlan();

    }, [])

    const value = {
        plan, setPlan,
        credits, setCredits,
        isDarkMode, setIsDarkMode,
        toggleDarkMode
    }

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export default AppProvider;