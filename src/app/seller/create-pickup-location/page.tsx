"use client";

import React, { use, useEffect, useState } from 'react';
import { MapPin, Phone, Home, Building, Map } from 'lucide-react';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonSelect from '@/components/CommonComponent/CommonInput/CommonSelectDropwown';
import { post } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useRouter } from 'next/navigation';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { useClientAuth } from '@/contexts/ClientAuthContext';

interface PickupFormData {
    pickup_location: string;
    phone: string;
    address: string;
    address_2: string;
    city: string;
    state: string;
    // country: string;
    pin_code: string;
}

interface ValidationErrors {
    [key: string]: string;
}

const PickupAddressForm: React.FC = () => {
    const router = useRouter();
    const [formData, setFormData] = useState<PickupFormData>({
        pickup_location: '',
        phone: '',
        address: '',
        address_2: '',
        city: '',
        state: '',
        pin_code: ''
    });

    const { user } = useClientAuth();

    useEffect(() => {
        if (user !== null && user !== undefined) {
            if (user?.role?.title === "seller") {
                setFormData((prev: any) => ({ ...prev, phone: user?.phone_no }));
            }
        }
    }, [user]);

    const { theme } = useThemeContext();

    const [country, setCountry] = useState('India');
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [isSubmitted, setIsSubmitted] = useState(false);

    const validateAddress = (address: string): boolean => {
        const housePattern = /(?:house|flat|apartment|plot|door|building|block|floor|room|shop|office|no\.?|#)\s*[-:]?\s*\d+|^\d+[-\/]?\d*/i;
        return housePattern.test(address.trim());
    };

    const validatePinCode = (pinCode: string): boolean => {
        const pinPattern = /^\d{1,6}$/;
        return pinPattern.test(pinCode) && pinCode.length <= 6;
    };

    const validateForm = (): ValidationErrors => {
        const newErrors: ValidationErrors = {};

        if (!formData.pickup_location.trim()) {
            newErrors.pickup_location = 'Pickup location is required';
        }

        // if (!formData.phone.trim()) {
        //     newErrors.phone = 'Phone number is required';
        // } else if (!/^\d{10}$/.test(formData.phone)) {
        //     newErrors.phone = 'Please enter a valid 10-digit phone number';
        // }

        if (!formData.address.trim()) {
            newErrors.address = 'Address is required';
        }
        // else if (!validateAddress(formData.address)) {
        //     newErrors.address = 'Address line 1 should have House no / Flat no / Road no.';
        // }

        if (!formData.city.trim()) {
            newErrors.city = 'City is required';
        }

        if (!formData.state.trim()) {
            newErrors.state = 'State is required';
        }

        if (!formData.pin_code.trim()) {
            newErrors.pin_code = 'Pin code is required';
        } else if (!validatePinCode(formData.pin_code)) {
            newErrors.pin_code = 'Pin code should be maximum 6 digits and contain only numbers';
        }

        return newErrors;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        // Special handling for pin_code to prevent invalid characters
        if (name === 'pin_code') {
            if (/[+\-e]/i.test(value)) {
                return; // Prevent input of +, -, e characters
            }
            if (!/^\d*$/.test(value)) {
                return; // Only allow digits
            }
            if (value.length > 6) {
                return; // Prevent more than 6 digits
            }
        }

        // Special handling for phone to only allow digits
        if (name === 'phone') {
            if (!/^\d*$/.test(value)) {
                return; // Only allow digits
            }
            if (value.length > 10) {
                return; // Prevent more than 10 digits
            }
        }

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const { name } = e.currentTarget;

        // For pin_code and phone, prevent +, -, e keys
        if ((name === 'pin_code' || name === 'phone') &&
            (e.key === '+' || e.key === '-' || e.key === 'e' || e.key === 'E')) {
            e.preventDefault();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newErrors = validateForm();
        setErrors(newErrors);
        setIsSubmitted(true);

        if (Object.keys(newErrors).length === 0) {
            console.log('Form submitted successfully:', formData);
            // Handle successful form submission here

            try {
                const res = await post('seller/create-pickup-address', {
                    "pickup_location": formData.pickup_location,
                    "phone": +(formData?.phone),
                    "address": formData?.address,
                    // "address": "Sdf building Saltlake, Sector 3",
                    "address_2": formData?.address_2,
                    "city": formData?.city,
                    "state": formData?.state,
                    "country": "India",
                    "pin_code": formData?.pin_code
                });

                if (res?.data?.success) {
                    _SUCCESS("Pickup address created successfully");
                    router.push("/seller/my-orders");
                }
            } catch (error: any) {
                if (error?.status === 401) {
                    _ERROR("You are logged out. Please login again.");
                } else {
                    _ERROR(error?.response?.data?.message);
                }
            }
        }
    };

    return (
        <div className="">
            <div className=" !mx-auto">
                <div className={`common_bg_color rounded-2xl shadow-xl overflow-hidden ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                    {/* Header */}
                    <div className="!px-8 !py-6">
                        <div className="flex items-center !space-x-3">
                            <div className="w-12 h-12  bg-[#FF4500] rounded-full flex items-center justify-center">
                                <MapPin className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <span className="cardhead font-bold">
                                    Pickup Address
                                </span>
                                <p className="!mt-1">
                                    Please provide your pickup location details
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="!p-8">
                        <div className="form_wrap">
                            <div className="!mb-4">
                                <CommonInput
                                    label="Address Line 1"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    error={!!errors.address}
                                    errorMessage={errors.address}
                                    requiredField={true}
                                />
                            </div>
                            <div className="wraper">
                                <CommonInput
                                    label="Pickup Location"
                                    name="pickup_location"
                                    value={formData.pickup_location}
                                    onChange={handleInputChange}
                                    error={!!errors.pickup_location}
                                    errorMessage={errors.pickup_location}
                                    requiredField={true}
                                />
                                <CommonInput
                                    label="Phone Number"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    onKeyDown={handleKeyDown}
                                    type="tel"
                                    maxLength={10}
                                    error={!!errors.phone}
                                    errorMessage={errors.phone}
                                    requiredField={true}
                                />
                            </div>
                            <div className="wraper">
                                <CommonInput
                                    label="City"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleInputChange}
                                    error={!!errors.city}
                                    errorMessage={errors.city}
                                    requiredField={true}
                                />
                                <CommonInput
                                    label="State"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleInputChange}
                                    error={!!errors.state}
                                    errorMessage={errors.state}
                                    requiredField={true}
                                />
                            </div>

                            <div className="wraper">
                                <CommonSelect
                                    label="Country"
                                    name="country"
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    // error={country !== ""}
                                    // errorMessage={errors.country}
                                    requiredField={true}
                                    options={[{ value: "India", label: "India" }]}
                                />
                                <CommonInput
                                    label="Pin Code"
                                    name="pin_code"
                                    value={formData.pin_code}
                                    onChange={handleInputChange}
                                    onKeyDown={handleKeyDown}
                                    type="text"
                                    maxLength={6}
                                    error={!!errors.pin_code}
                                    errorMessage={errors.pin_code}
                                    requiredField={true}
                                />
                            </div>

                        </div>

                        {/* Submit Button */}
                        <div className="mt-8 flex justify-end">
                            <button
                                type="submit"
                                className="common_btn2"
                            >
                                Save Pickup Address
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PickupAddressForm;