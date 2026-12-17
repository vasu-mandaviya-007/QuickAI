import React, { useState } from 'react'
import { Button, ListItemIcon, Menu, MenuItem } from '@mui/material'
import { GoDownload } from 'react-icons/go'
import { MdPictureAsPdf } from 'react-icons/md'
import { TbFileDescription } from 'react-icons/tb'
import { TiHtml5 } from 'react-icons/ti'
import ArticlePDF from './ArticlePDF'
import { PDFDownloadLink } from '@react-pdf/renderer'
import { marked } from 'marked'; // Import the parser


const DownloadMenu = ({ article, topic }) => {

    // const [openMenu, setOpenMenu] = useState(false)
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const filename = topic?.replace(/\s+/g, "-").toLowerCase() || "article";
    console.log("Generated filename:", filename);

    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleDownloadWord = () => {
        const htmlBody = marked.parse(article);

        // 1. Wrap the HTML in Microsoft Word XML namespaces
        const wordHtml = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
            <meta charset='utf-8'>
            <title>B.Tech Article</title>
            </head>
            <body>${htmlBody}</body>
        </html>
        `;

        // 2. Create a Blob with the specific MS Word MIME type. 
        // The '\ufeff' is a Byte Order Mark (BOM) that ensures Word reads UTF-8 characters properly.
        const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.doc`;
        link.click();

        URL.revokeObjectURL(url);
    };

    const handleDownloadHTML = () => {
        // 1. Convert Markdown to HTML
        const htmlBody = marked.parse(article);

        // 2. Wrap it in standard HTML tags with some basic styling
        // Inject Tailwind CDN and the typography plugin into the downloaded file
        const fullHtml = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="utf-8">
                <title>Article Export</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <script>
                tailwind.config = {
                    plugins: [
                    // You can pull the typography plugin directly via CDN setup
                    require('@tailwindcss/typography') // Note: In a raw HTML file with CDN, we use a specific script tag for plugins
                    ]
                }
                </script>
                <script src="https://cdn.tailwindcss.com?plugins=typography"></script>
            </head>
            <body class="p-10">
                <div class="prose max-w-none mx-auto">
                ${htmlBody}
                </div>
            </body>
            </html>
        `;

        // 3. Create a Blob and trigger the download
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.html`;
        link.click();

        // 4. Clean up memory
        URL.revokeObjectURL(url);
    };


    return (

        <>
            <Button
                variant="contained"
                startIcon={<GoDownload />}
                onClick={handleOpen}
            >
                Download
            </Button> 

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >

                <MenuItem onClick={handleDownloadHTML}>
                    <ListItemIcon>
                        <TiHtml5 />
                    </ListItemIcon>
                    HTML
                </MenuItem>

                <MenuItem onClick={handleDownloadWord}>
                    <ListItemIcon>
                        <TbFileDescription />
                    </ListItemIcon>
                    Word (.doc)
                </MenuItem>

                <MenuItem>
                    <ListItemIcon>
                        <MdPictureAsPdf />
                    </ListItemIcon>
                    <PDFDownloadLink
                        document={<ArticlePDF dynamicContent={article} />}
                        fileName={`${filename}.pdf`}
                    >
                        {/* {({ loading }) => loading ? 'Preparing Document...' : 'Download PDF'} */}
                        Download PDF
                    </PDFDownloadLink>
                </MenuItem>
            </Menu>
        </>
    )
}

export default DownloadMenu
