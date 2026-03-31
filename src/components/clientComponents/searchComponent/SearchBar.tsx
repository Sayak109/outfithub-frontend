"use client";

import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    onClear: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, onClear }) => {
    return (
        <div className="relative group w-full">
            <div className="absolute inset-0 rounded-lg blur opacity-25 group-hover:opacity-40 transition-opacity duration-300"></div>
            <div className="relative common_bg_color  rounded-lg shadow-lg common_border !p-4">
                <div className="flex items-center !space-x-3">
                    <Search className="w-5 h-5" />
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Search products..."
                        className="flex-1 outline-none   text-lg"
                    />
                    {value && (
                        <button
                            onClick={onClear}
                            className="!p-1  rounded-full transition-colors duration-200"
                        >
                            <X className="w-4 h-4 " />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};