import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowUp, ArrowDown } from 'lucide-react';

interface SearchResult {
    id: number;
    title: string;
    description: string;
    category: string;
}

const mockData: SearchResult[] = [
    { id: 1, title: "React Fundamentals", description: "Learn the basics of React development", category: "Programming" },
    { id: 2, title: "TypeScript Guide", description: "Master TypeScript for better code", category: "Programming" },
    { id: 3, title: "CSS Animations", description: "Create stunning CSS animations", category: "Design" },
    { id: 4, title: "JavaScript ES6", description: "Modern JavaScript features and syntax", category: "Programming" },
    { id: 5, title: "UI/UX Principles", description: "Design principles for better user experience", category: "Design" },
    { id: 6, title: "Node.js Backend", description: "Server-side JavaScript development", category: "Backend" },
    { id: 7, title: "Database Design", description: "Learn database architecture and design", category: "Backend" },
    { id: 8, title: "Responsive Design", description: "Create mobile-first responsive websites", category: "Design" },
    { id: 9, title: "API Development", description: "Build RESTful APIs with best practices", category: "Backend" },
    { id: 10, title: "Vue.js Basics", description: "Introduction to Vue.js framework", category: "Programming" },
    { id: 11, title: "Python for Beginners", description: "Start your Python programming journey", category: "Programming" },
    { id: 12, title: "Docker Containers", description: "Containerization with Docker", category: "DevOps" },
    { id: 13, title: "Git Version Control", description: "Master Git for version control", category: "DevOps" },
    { id: 14, title: "Machine Learning", description: "Introduction to ML concepts", category: "AI/ML" },
    { id: 15, title: "Data Visualization", description: "Create compelling data visualizations", category: "Data Science" },
];

const ClientSearchBar: React.FC = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [isFocused, setIsFocused] = useState(false);

    const searchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSelectedIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (query.trim()) {
            setIsLoading(true);
            const timer = setTimeout(() => {
                const filteredResults = mockData.filter(item =>
                    item.title.toLowerCase().includes(query.toLowerCase()) ||
                    item.description.toLowerCase().includes(query.toLowerCase()) ||
                    item.category.toLowerCase().includes(query.toLowerCase())
                );
                setResults(filteredResults);
                setIsOpen(true);
                setIsLoading(false);
                setSelectedIndex(-1);
            }, 200);

            return () => clearTimeout(timer);
        } else {
            setResults([]);
            setIsOpen(false);
            setIsLoading(false);
            setSelectedIndex(-1);
        }
    }, [query]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev < results.length - 1 ? prev + 1 : 0
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev > 0 ? prev - 1 : results.length - 1
                );
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && results[selectedIndex]) {
                    handleResultClick(results[selectedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setSelectedIndex(-1);
                inputRef.current?.blur();
                break;
        }
    };

    const handleResultClick = (result: SearchResult) => {
        setQuery(result.title);
        setIsOpen(false);
        setSelectedIndex(-1);
        console.log('Selected:', result);
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.focus();
    };

    const highlightMatch = (text: string, query: string) => {
        if (!query.trim()) return text;

        const regex = new RegExp(`(${query})`, 'gi');
        const parts = text.split(regex);

        return parts.map((part, index) =>
            regex.test(part) ? (
                <span key={index} className="bg-blue-100 text-blue-800 font-medium">
                    {part}
                </span>
            ) : part
        );
    };

    const getCategoryColor = (category: string) => {
        const colors = {
            'Programming': 'bg-blue-100 text-blue-800',
            'Design': 'bg-purple-100 text-purple-800',
            'Backend': 'bg-green-100 text-green-800',
            'DevOps': 'bg-orange-100 text-orange-800',
            'AI/ML': 'bg-red-100 text-red-800',
            'Data Science': 'bg-indigo-100 text-indigo-800',
        };
        return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="w-full  mx-auto" ref={searchRef}>
            <div className="relative">
                {/* Search Input Container */}
                <div className={`searchInputContainer`}>
                    {/* Search Icon */}
                    <div className='searchInputSubContainer'>
                        <div className="searchIconBox">
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </div>

                        {/* Input Field */}
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            onKeyDown={handleKeyDown}
                            placeholder="Search for tutorials, guides, or topics..."
                            className={`common_border searchInputBox`}
                        />
                    </div>

                    {/* Clear Button */}
                    {query && (
                        <button
                            onClick={clearSearch}
                            className=" absolute right-4 top-1/2 transform -translate-y-1/2 z-10 p-1 rounded-full hover:bg-gray-100 transition-colors duration-200  text-gray-400 hover:text-gray-600 "
                            aria-label="Clear search"
                        >
                            {/* <X className="w-4 h-4" /> */}
                        </button>
                    )}
                </div>

                {/* Search Results Dropdown */}
                {isOpen && (
                    <div className="  absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 shadow-xl shadow-gray-100 max-h-96 overflow-y-auto z-50 animate-in slide-in-from-top-2 duration-200">
                        {isLoading ? (
                            <div className="p-4 text-center text-gray-500">
                                <div className="inline-flex items-center gap-2">
                                    <Search className="w-4 h-4 animate-spin" />
                                    Searching...
                                </div>
                            </div>
                        ) : results.length > 0 ? (
                            <div className="py-2">
                                <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">
                                    {results.length} result{results.length !== 1 ? 's' : ''} found
                                </div>
                                {results.map((result, index) => (
                                    <div
                                        key={result.id}
                                        onClick={() => handleResultClick(result)}
                                        className={` px-4 py-3 cursor-pointer transition-all duration-150 border-l-4  ${index === selectedIndex ? 'bg-blue-50 border-l-blue-400 shadow-sm' : 'border-l-transparent hover:bg-gray hover:border-l-gray-300'} `}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-semibold text-gray-900 truncate">
                                                        {highlightMatch(result.title, query)}
                                                    </h3>
                                                    <span className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap
                            ${getCategoryColor(result.category)}
                          `}>
                                                        {result.category}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 line-clamp-2">
                                                    {highlightMatch(result.description, query)}
                                                </p>
                                            </div>
                                            {index === selectedIndex && (
                                                <div className="flex flex-col gap-1 text-blue-400 mt-1">
                                                    <ArrowUp className="w-3 h-3" />
                                                    <ArrowDown className="w-3 h-3" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : query.trim() ? (
                            <div className="p-8 text-center text-gray-500">
                                <div className="mb-2">
                                    <Search className="w-12 h-12 mx-auto text-gray-300" />
                                </div>
                                <p className="text-lg font-medium text-gray-400">No results found</p>
                                <p className="text-sm text-gray-400 mt-1">
                                    Try adjusting your search terms
                                </p>
                            </div>
                        ) : null}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientSearchBar;