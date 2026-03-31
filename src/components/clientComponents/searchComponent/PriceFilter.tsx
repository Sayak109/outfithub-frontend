import React, { useState, useRef, useEffect } from 'react';

interface PriceFilterProps {
    minPrice?: number;
    maxPrice?: number;
    onPriceChange?: (min: number, max: number) => void;
}

// const PriceFilter: React.FC<PriceFilterProps> = ({
//     minPrice = 0,
//     maxPrice = 100000,
//     onPriceChange
// }) => {
//     const [currentMin, setCurrentMin] = useState(minPrice);
//     const [currentMax, setCurrentMax] = useState(maxPrice);
//     const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);
//     const sliderRef = useRef<HTMLDivElement>(null);

//     const handleClear = () => {
//         setCurrentMin(minPrice);
//         setCurrentMax(maxPrice);
//         onPriceChange?.(minPrice, maxPrice);
//     };

//     const updatePrice = (clientX: number) => {
//         if (!sliderRef.current || !isDragging) return;

//         const rect = sliderRef.current.getBoundingClientRect();
//         const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
//         const value = Math.round(minPrice + percentage * (maxPrice - minPrice));

//         if (isDragging === 'min') {
//             const newMin = Math.min(value, currentMax - 100);
//             setCurrentMin(newMin);
//             onPriceChange?.(newMin, currentMax);
//         } else if (isDragging === 'max') {
//             const newMax = Math.max(value, currentMin + 100);
//             setCurrentMax(newMax);
//             onPriceChange?.(currentMin, newMax);
//         }
//     };

//     const handleMouseDown = (type: 'min' | 'max') => (e: React.MouseEvent) => {
//         e.preventDefault();
//         setIsDragging(type);
//     };

//     const handleMouseMove = (e: MouseEvent) => {
//         if (isDragging) {
//             updatePrice(e.clientX);
//         }
//     };

//     const handleMouseUp = () => {
//         setIsDragging(null);
//     };

//     React.useEffect(() => {
//         if (isDragging) {
//             document.addEventListener('mousemove', handleMouseMove);
//             document.addEventListener('mouseup', handleMouseUp);

//             return () => {
//                 document.removeEventListener('mousemove', handleMouseMove);
//                 document.removeEventListener('mouseup', handleMouseUp);
//             };
//         }
//     }, [isDragging]);

//     const minPercent = ((currentMin - minPrice) / (maxPrice - minPrice)) * 100;
//     const maxPercent = ((currentMax - minPrice) / (maxPrice - minPrice)) * 100;

//     const formatPrice = (price: number) => {
//         return `₹${price.toLocaleString()}`;
//     };

//     return (
//         <>
//             <div className="flex justify-between items-center mb-2!">
//                 <span className="!my-1">Price</span>
//             </div>
//             <div className="mb-3!">
//                 <div
//                     ref={sliderRef}
//                     className="relative h-1! bg-[#999898] rounded-full cursor-pointer"
//                 >
//                     <div
//                         className="absolute h-1! bg-[#2B96D5] rounded-full"
//                         style={{
//                             left: `${minPercent}%`,
//                             width: `${maxPercent - minPercent}%`,
//                         }}
//                     />

//                     <div
//                         className="absolute w-4 h-4 bg-[#2B96D5] border-2 border-[#D0D1D4] rounded-full shadow-md cursor-pointer hover:scale-110 transition-transform"
//                         style={{ left: `${minPercent}%`, transform: `translateX(-50%) translateY(-6px)` }}
//                         onMouseDown={handleMouseDown('min')}
//                     />

//                     <div
//                         className="absolute w-4 h-4 bg-[#2B96D5] border-2 border-[#D0D1D4] rounded-full shadow-md cursor-pointer hover:scale-110 transition-transform"
//                         style={{ left: `${maxPercent}%`, transform: `translateX(-50%) translateY(-6px)` }}
//                         onMouseDown={handleMouseDown('max')}
//                     />
//                 </div>
//             </div>

//             <div className="flex justify-between items-center">
//                 <div className="text-sm text-[#A5A5A5]">
//                     ₹{currentMin.toLocaleString()}
//                 </div>
//                 <div className="text-sm text-[#A5A5A5]">
//                     ₹{currentMax.toLocaleString()}
//                 </div>
//             </div>
//         </>
//     );
// };
const PriceFilter: React.FC<PriceFilterProps> = ({
    minPrice = 0,
    maxPrice = 100000,
    onPriceChange
}) => {
    const [globalMin, setGlobalMin] = useState(minPrice);
    const [globalMax, setGlobalMax] = useState(maxPrice);
    const [currentMin, setCurrentMin] = useState(minPrice);
    const [currentMax, setCurrentMax] = useState(maxPrice);
    const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);
    const sliderRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setCurrentMin(minPrice);
        setCurrentMax(maxPrice);
    }, [minPrice, maxPrice]);

    const handleClear = () => {
        setCurrentMin(minPrice);
        setCurrentMax(maxPrice);
        onPriceChange?.(minPrice, maxPrice);
    };

    const updatePrice = (clientX: number) => {
        if (!sliderRef.current || !isDragging) return;

        const rect = sliderRef.current.getBoundingClientRect();
        const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        // const value = Math.round(minPrice + percentage * (maxPrice - minPrice));
        const value = Math.round(globalMin + percentage * totalRange);

        if (isDragging === 'min') {
            const newMin = Math.min(value, currentMax - 100);
            setCurrentMin(newMin);
            onPriceChange?.(newMin, currentMax);
        } else if (isDragging === 'max') {
            const newMax = Math.max(value, currentMin + 100);
            setCurrentMax(newMax);
            onPriceChange?.(currentMin, newMax);
        }
    };

    const handleMouseDown = (type: 'min' | 'max') => (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(type);
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (isDragging) {
            updatePrice(e.clientX);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(null);
    };
    const handleTrackClick = (e: React.MouseEvent) => {
        if (!sliderRef.current) return;
        const rect = sliderRef.current.getBoundingClientRect();
        const percentage = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const value = Math.round(globalMin + percentage * totalRange);

        const midPoint = (currentMin + currentMax) / 2;

        if (value <= midPoint) {
            const newMin = Math.min(value, currentMax - 100);
            setCurrentMin(newMin);
            onPriceChange?.(newMin, currentMax);
        } else {
            const newMax = Math.max(value, currentMin + 100);
            setCurrentMax(newMax);
            onPriceChange?.(currentMin, newMax);
        }
    };

    useEffect(() => {
        setGlobalMin(minPrice);
        setGlobalMax(maxPrice);
    }, [minPrice, maxPrice]);

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging]);

    const totalRange = globalMax - globalMin;

    // now calculate correctly
    const minPercent = ((currentMin - globalMin) / totalRange) * 100;
    const maxPercent = ((currentMax - globalMin) / totalRange) * 100;

    return (
        <>
            <div className="flex justify-between items-center mb-2!">
                <span className="my-1">Price</span>
            </div>
            <div className="mb-3!">
                <div
                    ref={sliderRef}
                    className="relative h-1 bg-[#999898] rounded-full cursor-pointer"
                    onClick={handleTrackClick}
                >
                    <div
                        className="absolute h-1 bg-[#2B96D5] rounded-full"
                        style={{
                            left: `${minPercent}%`,
                            width: `${maxPercent - minPercent}%`,
                        }}
                    />

                    <div
                        className="absolute w-4 h-4 bg-[#2B96D5] border-1 border-[#D0D1D4] rounded-full shadow-md cursor-pointer hover:scale-110 transition-transform"
                        style={{ left: `${minPercent}%`, transform: `translateX(-50%) translateY(-6px)` }}
                        onMouseDown={handleMouseDown('min')}
                    />

                    <div
                        className="absolute w-4 h-4 bg-[#2B96D5] border-1 border-[#D0D1D4] rounded-full shadow-md cursor-pointer hover:scale-110 transition-transform"
                        style={{ left: `${maxPercent}%`, transform: `translateX(-50%) translateY(-6px)` }}
                        onMouseDown={handleMouseDown('max')}
                    />
                </div>
            </div>

            <div className="flex justify-between items-center">
                <div className="text-sm text-[#A5A5A5]">₹{currentMin.toLocaleString()}</div>
                <div className="text-sm text-[#A5A5A5]">₹{currentMax.toLocaleString()}</div>
            </div>
        </>
    );
};


export default PriceFilter;