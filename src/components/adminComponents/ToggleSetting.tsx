import React from 'react';
import ToggleSwitch from './ToggleSwitch';


export default function ToggleSetting({ title, description, enabled, onToggle, id }: any) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex-1">
                {/* <h4 className="text-base font-medium text-gray-900">{title}</h4> */}
                <p className="text-sm mt-1">{description}</p>
            </div>
            <div className="ml-4">
                <ToggleSwitch enabled={enabled} onToggle={onToggle} id={id} />
            </div>
        </div>
    );
}