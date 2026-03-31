import React from 'react';

export default function TextAreaField({
    label,
    id,
    value,
    onChange,
    placeholder,
    rows = 4,
    className = ''
}: any) {
    return (
        <div className={`space-y-2 ${className}`}>
            <label htmlFor={id} className="block text-sm font-semibold !mb-4">
                {label}
            </label>
            <textarea
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                rows={rows}
                className="w-full !px-3 !py-2 common_border rounded-md shadow-sm focus:outline-none  transition-colors duration-200 resize-none !text-[15px]"
            />
        </div>
    );
}
