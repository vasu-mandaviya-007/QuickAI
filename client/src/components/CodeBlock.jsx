import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// 1. Separate component to handle per-block copy state
export const CodeBlock = ({ language, value }) => {
    const [isCopied, setIsCopied] = useState(false); 

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setIsCopied(true);
            // Revert the button text back to "Copy code" after 2 seconds
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy text: ", err);
        }
    };

    return (
        <div style={{ position: 'relative', margin: '1em 0', borderRadius: '6px', overflow: 'hidden' }}>
            {/* Header bar mimicking ChatGPT */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#2d2d2d',
                color: '#b3b3b3',
                padding: '8px 16px',
                fontSize: '0.85rem',
                fontFamily: 'sans-serif'
            }}>
                <span style={{ textTransform: 'lowercase' }}>{language || 'text'}</span>

                <button
                    onClick={handleCopy}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: '#b3b3b3',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                >
                    {isCopied ? (
                        <>
                            {/* Checkmark Icon */}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            Copied!
                        </>
                    ) : (
                        <>
                            {/* Clipboard Icon */}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                            Copy code
                        </>
                    )}
                </button>
            </div>

            {/* Syntax Highlighter with top corners flattened to connect to the header */}
            <SyntaxHighlighter
                style={vscDarkPlus}
                language={language}
                PreTag="div"
                customStyle={{ margin: 0, borderRadius: '0 0 6px 6px' }} 
            >
                {value}
            </SyntaxHighlighter>

            {
                language === "html" && (
                    <iframe
                        title="preview"
                        srcDoc={value}
                        className="w-full h-screen top-0 left-0"
                    />
                )
            }


        </div>
    );
};