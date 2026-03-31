import React from 'react';

export default function ToggleSwitch({ enabled, onToggle, id }: any) {
    return (
        <button
            type="button"
            onClick={() => onToggle(!enabled)}
            className={`relative cursor-pointer inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out  focus:outline-none  ${enabled ? 'bg-[var(--sk-secondary-color)]' : 'bg-[var(--sk-body-color-light)]'
                }`}
            id={id.toString()}
        >
            <span
                className={`inline-block h-4 w-4 transform rounded-full  transition-transform duration-200 ease-in-out ${enabled ? 'translate-x-6 bg-white' : 'translate-x-1 bg-white'}`}
            />
        </button>
    );
}