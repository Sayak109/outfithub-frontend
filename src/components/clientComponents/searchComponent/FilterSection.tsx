"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Filter, ToggleLeft, ToggleRight } from 'lucide-react';
import { get, put } from '@/lib/api';
import PriceFilter from './PriceFilter';
import { debounce } from '@/lib/common';
export interface FilterData {
    categoryIds: number[];
    attributeIds: number[];
    isNewCollection: boolean;
    start_price: any;
    end_price: any;
    sortBy: string;
}

interface FilterSectionProps {
    filters: FilterData;
    showFilters?: any;
    onFiltersChange: (filters: FilterData) => void;
    className?: string;
    showMobileFilters?: boolean;
    setShowMobileFilters?: any;
}

const sortOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'price_low_to_high', label: 'Price: Low to High' },
    { value: 'price_high_to_low', label: 'Price: High to Low' }
];


export const FilterSection: React.FC<FilterSectionProps> = ({ filters, showFilters, onFiltersChange, className = "shadow-lg", showMobileFilters, setShowMobileFilters }) => {
    const [openDropdowns, setOpenDropdowns] = useState<string[]>([]);

    const [categoryOption, setCategoryOption] = useState<null | any>(null);
    const [attributeOption, setAttributeOption] = useState<null | any>(null);
    const [priceBounds, setPriceBounds] = useState({ low: 0, high: 100 });
    const [prices, setPrices] = useState<{ min: number; max: number }>({
        min: 0,
        max: 1000,
    });
    const [selectedPriceRange, setSelectedPriceRange] = useState<{ min: number; max: number }>({
        min: 0,
        max: 1000,
    });

    const getAllFilters = () => {
        try {
            // const res = await put('/search');
            if (showFilters) {
                const data = showFilters;
                console.log("data", data);
                const formatteCategorydData = data?.categories && data?.categories?.length > 0 && data?.categories.map((category: any) => ({
                    id: parseInt(category.id),
                    name: category.name,
                    subcategories: category.sub_categories?.map((sub: any) => ({
                        id: parseInt(sub.id),
                        name: sub.name,
                    })) || [],
                }));
                setCategoryOption(formatteCategorydData);
                setAttributeOption(data?.attributes);
            }
        } catch (error: any) {
            console.log("Error fetching filters:", error.message);
        }
    }
    useEffect(() => {
        getAllFilters();
    }, [showFilters]);

    useEffect(() => {
        console.log("showFilters?.priceRange", showFilters?.priceRange);
        if (showFilters?.priceRange) {
            const rawLow = showFilters.priceRange.min;
            const rawHigh = showFilters.priceRange.max;

            if (rawLow != null && rawHigh != null && !isNaN(rawLow) && !isNaN(rawHigh)) {
                setPrices({
                    min: Number(rawLow),
                    max: Number(rawHigh),
                });
            }
        }
    }, [showFilters]);

    const debouncedUpdateFilters = useCallback(
        debounce((min: number, max: number) => {
            updateFilters({ start_price: min, end_price: max });
        }, 400),
        [filters] // rebuild if filters change
    );


    const handlePriceChange = (min: number, max: number) => {
        setSelectedPriceRange({ min, max });
        debouncedUpdateFilters(min, max);
    };

    const toggleDropdown = (dropdown: string) => {
        setOpenDropdowns(prev =>
            prev.includes(dropdown)
                ? prev.filter(d => d !== dropdown)
                : [...prev, dropdown]
        );
    };

    const updateFilters = (updates: Partial<FilterData>) => {
        console.log(updates, "updates");
        onFiltersChange({ ...filters, ...updates });
    };

    const toggleCategoryId = (id: number) => {
        const newIds = filters.categoryIds.includes(id)
            ? filters.categoryIds.filter(categoryId => categoryId !== id)
            : [...filters.categoryIds, id];
        updateFilters({ categoryIds: newIds });
    };

    const toggleAttributeId = (id: number) => {
        const newIds = filters.attributeIds.includes(id)
            ? filters.attributeIds.filter(attributeId => attributeId !== id)
            : [...filters.attributeIds, id];
        updateFilters({ attributeIds: newIds });
    };



    return (
        <div className={`common_bg_color rounded-lg  !p-6 !space-y-2 ${className}`}>
            <div className="flex items-center justify-between !space-x-2 !pb-4 ">
                <div className='flex items-center !space-x-2 '>
                    <i className="fa-solid fa-filter"></i>
                    <p className="cardhead font-semibold">Filters</p>
                </div>
                {showMobileFilters && <i className="fa-solid fa-xmark text-[20px]" onClick={() => setShowMobileFilters(false)}></i>}
            </div>

            <div>
                <button
                    onClick={() => toggleDropdown('categories')}
                    className="w-full flex items-center justify-between !p-3  rounded-lg common_border transition-colors duration-200"
                >
                    <span className="">Categories</span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdowns.includes('categories') ? 'rotate-180' : ''
                        }`} />
                </button>
                {openDropdowns.includes('categories') && (
                    <div className="!mt-2 !p-3 common_border rounded-lg !space-y-2 animate-fadeIn h-[300px] overflow-y-auto">
                        {categoryOption?.map((category: any) => (
                            <div key={category.id}>
                                <label className="flex items-center !space-x-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={filters.categoryIds.includes(category.id)}
                                        onChange={() => toggleCategoryId(category.id)}
                                        className="rounded common_border"
                                    />
                                    <span className="  transition-colors duration-200">
                                        {category.name}
                                    </span>
                                </label>
                                <div className="!ml-6 !mt-1 !space-y-1">
                                    {category?.subcategories?.map((sub: any) => (
                                        <label key={sub.id} className="flex items-center !space-x-1 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={filters.categoryIds.includes(sub.id)}
                                                onChange={() => toggleCategoryId(sub.id)}
                                                className="rounded common_border"
                                            />
                                            <span className="">
                                                {sub.name}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {/* <div>
                {prices.min !== null && prices.max !== null && (
                    <PriceFilter
                        minPrice={prices.min}
                        maxPrice={prices.max}
                        onPriceChange={handlePriceChange}
                    />
                )}
            </div> */}

            <div className='flex flex-col gap-3'>
                <span className="!my-1">Attributes</span>
                {
                    attributeOption?.map((attribute: any, index: any) => (
                        <div className='common_border rounded-lg' key={index}>
                            <button
                                onClick={() => toggleDropdown(`attribute-${index}`)}
                                className="w-full flex items-center justify-between !p-3  rounded-lg transition-colors duration-200"
                            >
                                <span className="">{attribute.name}</span>
                                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdowns.includes(`attribute-${index}`) ? 'rotate-180' : ''
                                    }`} />
                            </button>
                            {openDropdowns.includes(`attribute-${index}`) && (
                                <div className="!mb-2 !-3  rounded-lg !space-y-1 animate-fadeIn  overflow-y-auto">
                                    <div className="!space-y-1 !ml-">
                                        {attribute.terms.map((value: any) => (
                                            <label key={value.id} className="flex items-center !space-x-1 cursor-pointer group !ml-4">
                                                <input
                                                    type="checkbox"
                                                    checked={filters.attributeIds.includes(value.id)}
                                                    onChange={() => toggleAttributeId(value.id)}
                                                    className="rounded common_border"
                                                />
                                                <span className="transition-colors duration-200 !ml-1">
                                                    {value.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                }
            </div>

            {/* New Collection Toggle */}
            <div className="flex items-center justify-between common_border !p-3 common_bg_color rounded-lg">
                <span className="">New Collection</span>
                <button
                    onClick={() => updateFilters({ isNewCollection: !filters.isNewCollection })}
                    className="transition-transform duration-200 hover:scale-110"
                >
                    {filters.isNewCollection ? (
                        <ToggleRight className="w-8 h-8 !text-[var(--sk-secondary-color)]" />
                    ) : (
                        <ToggleLeft className="w-8 h-8 " />
                    )}
                </button>
            </div>

            <div>
                <p className="!mb-3">Sort By</p>
                <select
                    value={filters.sortBy}
                    onChange={(e) => updateFilters({ sortBy: e.target.value })}
                    className="w-full !p-3 common_border rounded-lg common_bg_color focus:outline-none"
                >
                    {sortOptions.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>


        </div>
    );
};