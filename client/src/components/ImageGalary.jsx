import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useAuth } from '@clerk/clerk-react'
import { ImageList, ImageListItem } from '@mui/material';

const ImageGalary = () => {

    const { getToken } = useAuth();

    const [images, setImages] = useState([])

    const fetchImages = async () => {

        try {

            const token = await getToken();

            const res = await axios.post("http://localhost:3001/api/ai/image-galary", {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            // const allImages = []
            setImages([])
            res.data.images.map((img, i) => {
                // console.log("Image ", i, ":", img)
                // console.log(img.images);
                setImages(prev => [...prev, ...img.images])
            })
            console.log(images)

        } catch (error) {

            console.error("Error fetching images:", error);

        }
    }

    useEffect(() => {

        fetchImages();

    }, [])

    // const itemData = [
    //     {
    //         img: 'https://images.unsplash.com/photo-1549388604-817d15aa0110',
    //         title: 'Bed',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1525097487452-6278ff080c31',
    //         title: 'Books',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1523413651479-597eb2da0ad6',
    //         title: 'Sink',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1563298723-dcfebaa392e3',
    //         title: 'Kitchen',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1588436706487-9d55d73a39e3',
    //         title: 'Blinds',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1574180045827-681f8a1a9622',
    //         title: 'Chairs',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1530731141654-5993c3016c77',
    //         title: 'Laptop',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1481277542470-605612bd2d61',
    //         title: 'Doors',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7',
    //         title: 'Coffee',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1516455207990-7a41ce80f7ee',
    //         title: 'Storage',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1597262975002-c5c3b14bbd62',
    //         title: 'Candle',
    //     },
    //     {
    //         img: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4',
    //         title: 'Coffee table',
    //     },
    // ];

    return (

        <div className="h-full overflow-y-auto p-10">
            {/* <ImageList variant="woven" cols={4} gap={8}>
                {images.map((item, index) => (
                    <ImageListItem key={index}>
                        <img
                            src={item}
                            alt="generated"
                            loading="lazy"
                            style={{ borderRadius: 8 }}
                        />
                    </ImageListItem>
                ))}
            </ImageList> */}
            <ImageList variant="masonry" cols={4} gap={8}>
                {images.map((item) => (
                    <ImageListItem className='group relative' key={item}>
                        <img
                            srcSet={`${item}?w=248&fit=crop&auto=format&dpr=2 2x`}
                            src={`${item}?w=248&fit=crop&auto=format`}
                            alt="generated"
                            loading="lazy"
                        />
                        {/* <div className='absolute top-0 left-0 h-full w-full bg-linear-to-b from-transparent to-white/50 z-10'> */}
                        <div class="absolute inset-0 cursor-pointer bg-linear-to-t from-white/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div class="absolute bottom-0 left-0 right-0 p-4">
                                <p class="text-white text-sm font-medium truncate">Elon Musk And Venezuela President</p>
                            </div>
                        </div>

                    </ImageListItem>
                ))}
            </ImageList>

        </div>


    )
}

export default ImageGalary
