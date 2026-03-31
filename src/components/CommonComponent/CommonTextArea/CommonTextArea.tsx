import React from "react";

interface CommonTextareaProps {
    label: string;
    name: string;
    value: string;
    onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    className?: string;
    onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    error?: any;
    errorMessage?: string;
    onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
    disable?: boolean;
    rows?: number;
    cols?: number;
    requiredField?: boolean;
    textAreaClass?: string
}

const CommonTextarea: React.FC<CommonTextareaProps> = ({
    label,
    name,
    value,
    onChange,
    className = "",
    onKeyDown,
    error = false,
    errorMessage = "",
    onBlur,
    disable = false,
    rows = 4,
    cols,
    requiredField,
    textAreaClass
}) => {
    return (
        <>
            <div className={`input_container ${className}`}>
                <textarea
                    required
                    name={name}
                    value={value}
                    onChange={onChange}
                    className={`styled_input_bar ${textAreaClass} ${error ? "error_input" : ""} max-h-[400px]`}
                    placeholder=" "
                    onKeyDown={onKeyDown}
                    id={`textarea-${name}`}
                    onBlur={onBlur}
                    disabled={disable}
                    rows={rows}
                    cols={cols}
                />
                <label
                    className={`input_label ${error ? "error_label" : ""}`}
                    htmlFor={`textarea-${name}`}
                >
                    {label}
                    {requiredField && <span>{`*`}</span>}
                </label>
                {error && <span className="error_message">{errorMessage}</span>}
            </div>
        </>
    );
};

export default CommonTextarea;
