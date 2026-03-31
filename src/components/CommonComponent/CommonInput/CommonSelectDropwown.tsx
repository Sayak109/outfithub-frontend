import React from "react";
// import CommonInputStyle from "./CommonInput.module.css";

interface Option {
    label: string;
    value: string;
    colorHex?: string
}

interface CommonSelectProps {
    label: string;
    name: string;
    value: string;
    options: Option[];
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    className?: string;
    error?: any;
    errorMessage?: string;
    onfocus?: () => void;
    requiredField?: boolean
}

const isValidHexColor = (color: string): boolean => {
    if (!color) return false;
    // Allow optional # at start, followed by 3 or 6 hex chars
    const hexRegex = /^#?([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/;
    return hexRegex.test(color.trim());
};

const CommonSelect: React.FC<CommonSelectProps> = ({
    label,
    name,
    value,
    options,
    onChange,
    className = "",
    error = false,
    errorMessage = "",
    onfocus,
    requiredField,
}) => {
    return (
        <>
            <div className={`input_container selectbox ${className}`}>
                <select
                    name={name}
                    value={value}
                    onChange={onChange}
                    required
                    className={`styled_input_bar ${error ? 'error_input' : ""}`}
                    id={`select-${name}`}
                >
                    <option value="" disabled hidden></option>
                    {/* {options && options?.length > 0 ? options.map((option) => (
                        <option key={option.value} value={option.value} className={isValidHexColor(option.value) ? `bg-[${option.value}] text-blue-500` : "bg-black"}>
                            {
                                isValidHexColor(option.value) ?
                                    option.label
                                    : option.label
                            }
                        </option>
                    )) :
                        <option value="" disabled>No Data Found</option>
                    } */}
                    {options && options.length > 0 ? options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            style={{
                                backgroundColor: option.colorHex || "transparent",
                                borderBottom: "3px",
                                borderColor: "#fff",
                                color: option.colorHex ? "#fff" : "#000",
                                padding: "8px",
                            }}
                        >
                            {option.colorHex ? "● " + option.label : option.label}
                        </option>
                    )) :
                        <option value="" disabled>No Data Found</option>
                    }
                </select>
                <label
                    className={`input_label ${error ? 'error_label' : ""}`}
                    htmlFor={`select-${name}`}
                >
                    {label}
                    {requiredField && <span>{`*`}</span>}
                </label>
                {error && <span className={`error_message`}>{errorMessage}</span>}
            </div >
        </>
    );
};

export default CommonSelect;
