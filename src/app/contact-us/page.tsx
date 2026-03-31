"use client";
import React, { useEffect, useState } from 'react'
import contacusImage from "../../assets/images/contact_us.png"
import Image from 'next/image'
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea'
import { AnyAaaaRecord } from 'dns';
import { post } from '@/lib/api';
import { _SUCCESS } from '@/lib/toastStyles';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { set } from 'date-fns';

const ContactUs = () => {
    const { user } = useClientAuth();
    const [message, setMessage] = useState("");
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [messageError, setMessageError] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [fileUploadError, setFileUploadError] = useState("");
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/gif", "application/pdf"];

    useEffect(() => {
        if (user !== null && user !== undefined) {
            setEmail(user.email);
        }
    }, [user])


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFileUploadError("");
        const selectedFiles = Array.from(e.target.files || []);
        const validFiles = selectedFiles.filter((file) =>
            allowedTypes.includes(file.type)
        );

        if (validFiles.length !== selectedFiles.length) {
            setFileUploadError("Only images (jpg, png, gif) and PDF files are allowed.");
        } else {
            setFileUploadError("");
        }

        const newFiles = [...files, ...validFiles];
        if (newFiles.length > 5) {
            setFileUploadError("You can upload a maximum of 5 files.");
            return;
        }

        setFiles(newFiles);
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim()) {
            setEmailError("Email is required.");
            return;
        }

        if (!message.trim()) {
            setMessageError("Message is required.");
            return;
        }

        setMessageError("");

        const formData = new FormData();
        formData.append("body", message);
        formData.append("title", "");
        formData.append("email", email);

        files.forEach((file) => {
            if (file.type === "application/pdf") {
                formData.append("pdf", file); // PDFs go into pdfs[]
            } else {
                formData.append("images", file); // Images go into images[]
            }
        });

        // // Debug log (since FormData can't be directly inspected)
        // console.log("Body:", message);
        // console.log(
        //     "Images:",
        //     files.filter((f) => f.type !== "application/pdf")
        // );
        // console.log(
        //     "PDFs:",
        //     files.filter((f) => f.type === "application/pdf")
        // );

        // Example API call
        try {
            const res = await post(`support-ticket`, formData);
            if (res?.data?.success) {
                _SUCCESS("Message sent successfully. Check your mail for a response.");
                setMessage("");
                setFiles([]);
                setEmail("");
            }
        } catch (error: any) {

        }
    };

    return (
        <div className='w-full flex flex-col lg:flex-row cardbox'>
            <div className='w-full lg:w-1/2'>
                <Image
                    src={contacusImage}
                    alt="contact us"
                    width={1000}
                    height={1000}
                />
            </div>
            <div className='w-full flex flex-col justify-between lg:w-1/2 !mt-3 lg:!mt-0'>
                <div>
                    <div className='!mb-3'>
                        <CommonInput
                            name='email'
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setEmailError('') }}
                            label='Email'
                            requiredField
                            type='email'
                            error={emailError !== ""}
                            errorMessage={emailError}
                            inputClass={"!rounded-[13px]"}
                        />
                    </div>
                    <div>
                        <CommonTextarea
                            name='message'
                            value={message}
                            onChange={(e) => { setMessage(e.target.value); setMessageError('') }}
                            label='Message'
                            requiredField
                            error={messageError !== ""}
                            errorMessage={messageError}
                            textAreaClass={"!rounded-[13px]"}
                        />
                    </div>
                    <div className="flex items-center gap-3 !mt-2 lg:!mt-0 !ml-1 ">
                        <span>Attach File</span>
                        <input
                            type="file"
                            id="file-upload"
                            accept="image/*,.pdf"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <label
                            htmlFor="file-upload"
                            className="cursor-pointer flex items-center justify-center !px-[8px] !py-[7px] bg-[var(--sk-primary-color)] text-white rounded-full transition"
                        >
                            <i className="fa-solid fa-plus"></i>
                        </label>
                        <span className="text-sm text-gray-500">
                            {files.length}/5 files uploaded
                        </span>
                    </div>
                    {files.length > 0 && (
                        <ul className="!mt-3 flex flex-wrap gap-2 items-center justify-start !space-y-1 text-sm">
                            {files.map((file, index) => (
                                <li
                                    key={index}
                                    className="flex items-center justify-between gap-2 common_bg_color common_border !px-3 !py-1 rounded-lg"
                                >
                                    <span className="truncate">{file.name}</span>
                                    <button
                                        onClick={() => removeFile(index)}
                                        className="text-red-500  hover:underline"
                                    >
                                        <i className="fa-solid fa-trash-can"></i>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {fileUploadError !== "" && <p className='text-red-500 !mt-2'>{fileUploadError}</p>}
                </div>

                <div className='w-full !mt-[50px] lg:!mt-3'>
                    <button className="common_btn2 !w-full" onClick={handleSubmit}>Submit</button>
                </div>

            </div>
        </div>
    )
}

export default ContactUs