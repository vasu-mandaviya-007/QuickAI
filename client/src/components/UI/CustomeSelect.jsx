import { useState, useRef, useEffect } from "react";

export default function CustomSelect({ options = [], value, onChange, placeholder = "Select..." }) {
    const [open, setOpen] = useState(false);
    const selectRef = useRef();

    // close when clicked outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectRef.current && !selectRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div className="relative w-64" ref={selectRef}>

            {/* Select Box */}
            <div
                onClick={() => setOpen(!open)}
                className="border rounded-lg px-4 py-2 bg-white cursor-pointer flex justify-between items-center"
            >
                <span className="text-gray-700">
                    {selectedOption ? selectedOption.label : placeholder}
                </span>

                <svg
                    className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </div>

            {/* Dropdown */}
            {open && (
                <div className="absolute w-full mt-2 bg-white border rounded-lg shadow-lg z-50">
                    {options.map((option) => (
                        <div
                            key={option.value}
                            onClick={() => {
                                onChange(option.value);
                                setOpen(false);
                            }}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                        >
                            {option.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
