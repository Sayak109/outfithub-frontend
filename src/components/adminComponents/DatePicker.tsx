'use client';

import React, { useState, useRef, useEffect } from "react";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

type DateRangePickerCompProps = {
    onApply?: (range: { startDate: string; endDate: string }) => void;
    showPicker: boolean;
    setShowPicker: React.Dispatch<React.SetStateAction<boolean>>;
};

const DateRangePickerComp: React.FC<DateRangePickerCompProps> = ({ onApply, showPicker, setShowPicker }) => {

    // const [showPicker, setShowPicker] = useState(false);
    const [range, setRange] = useState<any>([
        {
            startDate: new Date(),
            endDate: new Date(),
            key: "selection",
        },
    ]);

    const pickerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setShowPicker(false);
            }
        };

        if (showPicker) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showPicker]);

    const formatDate = (date: Date) => {
        return date.toLocaleDateString("en-CA");
    };



    return (
        <div className=" flex justify-end flex-col items-center w-[fit-content] ">
            {/* <div className="flex justify-end mb-3">
                <button
                    className="common_btn2 !py-[2px] !px-[15px]"
                    onClick={() => setShowPicker(!showPicker)}
                >
                    Select Range
                </button>
            </div> */}

            {showPicker && (
                <div
                    ref={pickerRef}
                    className=" common_bg_color flex justify-end flex-col items-center w-[fit-content] !p-2 rounded-lg"
                >
                    <DateRange
                        editableDateInputs={true}
                        onChange={(item: any) => setRange([item.selection])}
                        moveRangeOnFirstSelection={false}
                        rangeColors={["#2B96D5"]}
                        months={2}
                        direction="horizontal"
                        ranges={range}

                    />

                    <div className="flex items-center justify-between">
                        <button
                            className="common_btn2_active m-3!"
                            onClick={() =>
                                setRange([
                                    {
                                        startDate: new Date(),
                                        endDate: new Date(),
                                        key: "selection",
                                    },
                                ])
                            }
                        >
                            Clear
                        </button>
                        <span className="text-sm text-[#999898] mx-2!">
                            {range[0]?.startDate && range[0]?.endDate
                                ? `${formatDate(range[0].startDate)} → ${formatDate(range[0].endDate)}`
                                : "No date selected"}
                        </span>
                        <button
                            className="common_btn2 m-3! !py-[2px]"
                            onClick={() => {
                                setShowPicker(false);
                                onApply?.({
                                    startDate: formatDate(range[0].startDate),
                                    endDate: formatDate(range[0].endDate),
                                });
                            }}
                        >
                            Apply
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DateRangePickerComp;
