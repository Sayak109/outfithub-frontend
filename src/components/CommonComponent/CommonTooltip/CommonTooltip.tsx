'use client';

import React, { useState, useRef } from 'react';

interface CustomTooltipProps {
    content: string;
    children: React.ReactNode;
    position?: 'top' | 'bottom';
}

// const CustomTooltip: React.FC<CustomTooltipProps> = ({ content, children }) => {
//     const [visible, setVisible] = useState(false);
//     const id = useRef(`tooltip-default}`);

//     return (
//         <div
//             className="relative inline-block"
//             onMouseEnter={() => setVisible(true)}
//             onMouseLeave={() => setVisible(false)}
//         >
//             <div data-tooltip-target={id.current}>
//                 {children}
//             </div>

//             <div
//                 data-tooltip={id.current}
//                 data-tooltip-mount="opacity-100 scale-100"
//                 data-tooltip-unmount="opacity-0 scale-0 pointer-events-none"
//                 data-tooltip-transition="transition-all duration-200 origin-bottom"
//                 className={` absolute z-50 whitespace-normal break-words rounded-sm bg-gray-600 py-0.5! px-1! font-sans text-sm font-normal text-white focus:outline-none
//       ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-0 pointer-events-none'}
//       transition-all duration-200 origin-bottom
//       bottom-full left-1/2 -translate-x-1/2 !mb-3 
//     `}
//             >
//                 {content}
//                 <div className="absolute top-full left-1/2 -translate-x-1/2">
//                     <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-600"></div>
//                 </div>
//             </div>
//         </div>

//     );
// };

const CustomTooltip: React.FC<CustomTooltipProps> = ({
    content,
    children,
    position = 'top',
}) => {
    const [visible, setVisible] = useState(false);
    const id = useRef(`tooltip-default}`);

    const isTop = position === 'top';
    return (
        <div
            className="relative inline-block"
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
        >
            <div data-tooltip-target={id.current}>
                {children}
            </div>

            <div
                data-tooltip={id.current}
                className={`
          absolute z-[999] whitespace-normal break-words rounded-sm bg-gray-600 py-0.5! px-1! text-sm text-white
          transition-all duration-200
          ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-0 pointer-events-none'}
          ${isTop ? 'bottom-full mb-2' : 'top-full mt-2'}
          left-1/2 transform -translate-x-1/2
        `}
            >
                {content}
                <div
                    className={`
            absolute left-1/2 transform -translate-x-1/2
            ${isTop ? 'top-full' : 'bottom-full'}
          `}
                >
                    <div
                        className={`
              w-0 h-0 border-l-4 border-r-4 
              ${isTop
                                ? 'border-t-4 border-l-transparent border-r-transparent border-t-gray-600'
                                : 'border-b-4 border-l-transparent border-r-transparent border-b-gray-600'}
            `}
                    />
                </div>
            </div>
        </div>
    );
};

export default CustomTooltip;
