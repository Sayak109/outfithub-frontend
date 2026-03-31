import React from "react";
// import CommonInputStyle from "./CommonInput.module.css";

interface CommonInputProps {
    label: string;
    name: string;
    value: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    className?: string;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    error?: any;
    errorMessage?: string;
    pattern?: string;
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
    disable?: boolean
    maxLength?: number,
    min?: string | number;
    requiredField?: boolean
    style?: any
    inputClass?: any
    readOnly?: any,
    defaultValue?: any
}

const CommonInput: React.FC<CommonInputProps> = ({
    label,
    name,
    value,
    onChange,
    type = "text",
    className = "",
    onKeyDown,
    error = false,
    errorMessage = "",
    pattern,
    onBlur,
    disable = false,
    maxLength,
    min,
    requiredField,
    style,
    inputClass,
    readOnly,
    defaultValue
}) => {
    return (
        <>
            <div className={` input_container ${className}`}>
                <input
                    required
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className={`styled_input_bar ${inputClass} ${error ? "error_input" : ""}`}
                    placeholder=" "
                    onKeyDown={onKeyDown}
                    id={`input-${name}`}
                    pattern={pattern}
                    onBlur={onBlur}
                    disabled={disable}
                    maxLength={maxLength}
                    min={min}
                    style={style}
                    readOnly={readOnly}
                    defaultValue={defaultValue}
                />
                <label
                    className={`input_label ${error ? "error_label" : ""}`}
                    htmlFor={`input-${name}`}
                >
                    {label}
                    {requiredField && <span>{`*`}</span>}
                </label>
                {error && <span className={`error_message`}>{errorMessage}</span>}
            </div>
        </>
    );
};

export default CommonInput;
