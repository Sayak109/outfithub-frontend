import React, { useState } from 'react';

const ReadMore = ({ desc }: { desc: string }) => {
    const [showFull, setShowFull] = useState(false);

    const words = desc?.split(' ') || [];
    const isLong = words.length > 10;

    const handleToggle = () => {
        if (isLong) setShowFull(!showFull);
    };

    const displayedText = showFull ? desc : words.slice(0, 10).join(' ');

    return (
        <span
            className="cursor-pointer inline"
            onClick={handleToggle}
        >
            {displayedText}
            {isLong && !showFull && (
                <span className="text-blue-400 ml-1">...read more</span>
            )}
        </span>
    );
};

export default ReadMore;