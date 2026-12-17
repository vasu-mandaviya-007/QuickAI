import React, { useContext } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Layout from './pages/Layout'
import Dashboard from './pages/Dashboard'
import WriteArticle from './pages/WriteArticle'
import BlogTitles from './pages/BlogTitles'
import ReviewResume from './pages/ReviewResume'
import Community from './pages/Community'
import GenerateImages from './pages/GenerateImages'
import RemoveBackground from './pages/RemoveBackground'
import RemoveObject from './pages/RemoveObject'
import { useAuth } from '@clerk/clerk-react'
import { useEffect } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { AppContext } from './context/AppContext'
import NotFound from './pages/NotFound'
import ImageGalary from './components/ImageGalary'
import GenerateVideo from './pages/GenerateVideo'
import GenerateCode from './pages/GenerateCode'
import GenerateSpeech from './pages/GenerateSpeech'

const App = () => {

    // const { getToken } = useAuth()

    // useEffect(() => {
    //     getToken().then((token) => console.log(token))
    // }, [])

    const { isDarkMode } = useContext(AppContext);

    const theme = createTheme({

        palette: {
            mode: isDarkMode ? "dark" : "light",
        },

        components: {
            MuiButton: {
                styleOverrides: {
                    contained: {
                        background: "linear-gradient(to top left,#6366f1, #3b82f6, #06b6d4)",
                        color: "#fff",

                        '&:hover': {
                            filter: "brightness(1.1)",
                        },

                        /* ✅ restore default disabled look */
                        '&.Mui-disabled': {
                            background: isDarkMode
                                ? "rgba(255,255,255,0.12)"
                                : "rgba(0,0,0,0.12)",
                            color: isDarkMode
                                ? "rgba(255,255,255,0.3)"
                                : "rgba(0,0,0,0.26)",
                        },
                    }
                }
            }
        }
    });

    return (

        <div>
            <ThemeProvider theme={theme}>

                <Routes>

                    <Route path='/' element={<Home />} />

                    <Route path='/ai' element={<Layout />}>

                        <Route index element={<Dashboard />} />
                        <Route path='write-article' element={<WriteArticle />} />
                        <Route path='blog-titles' element={<BlogTitles />} />
                        <Route path='generate-images' element={<GenerateImages />} />
                        <Route path='generate-video' element={<GenerateVideo />} />
                        <Route path='generate-speech' element={<GenerateSpeech />} />
                        <Route path='generate-code' element={<GenerateCode />} />
                        <Route path='remove-background' element={<RemoveBackground />} />
                        <Route path='remove-object' element={<RemoveObject />} />
                        <Route path='review-resume' element={<ReviewResume />} />
                        <Route path='community' element={<Community />} />
                        <Route path='image/galary' element={<ImageGalary />} />

                    </Route>

                    <Route path='*' element={<NotFound />} />

                </Routes>

            </ThemeProvider>

        </div>

    )

}

export default App
