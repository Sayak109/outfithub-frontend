import React, { useState, useEffect } from 'react';
import {
    Clock,
    CheckCircle,
    AlertCircle,
    FileText,
    User,
    Shield,
    Mail,
    Phone,
    ChevronDown,
    ChevronUp,
    MessageCircle,
    HelpCircle,
    Calendar,
    Star,
    Building,
    GavelIcon
} from 'lucide-react';
import darklogoimg from "../../../assets/images/logoImg/logo-b.png";
import whitelogoimg from "../../../assets/images/logoImg/logo-w.png";
import Image from 'next/image';
import Link from 'next/link';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { put } from '@/lib/api';
import { decryptData } from '@/lib/common';
import { _ERROR } from '@/lib/toastStyles';

function PendingPageComponent() {
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
    const [timeElapsed, setTimeElapsed] = useState(0);
    const [email, setEmail] = useState('');
    const [contact, setContact] = useState('');
    const { theme } = useThemeContext();

    const getSettingsDetails = async () => {
        try {
            const res = await put('/admin-settings')
            if (res?.data?.success) {
                const decryptedData = decryptData(res?.data?.data);
                const settings = decryptedData?.find((item: any) => item?.title === "general-settings")?.metadata;

                setEmail(settings?.email);
                setContact(settings?.contact);
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
            } else {
                _ERROR(error?.response?.data?.message);
            }
        }
    }

    useEffect(() => {
        getSettingsDetails()
    }, [])

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeElapsed(prev => prev + 1);
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, []);

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const approvalSteps = [
        {
            id: 1,
            title: "Document Review",
            description: "Verifying your business documents and identity",
            icon: FileText,
            status: 'reviewing'
        },
        {
            id: 2,
            title: "Background Check",
            description: "Conducting security and compliance verification",
            icon: Shield,
            status: 'reviewing'
        },
        {
            id: 3,
            title: "Final Review",
            description: "Final approval by our specialist team",
            icon: User,
            status: 'reviewing'
        }
    ];

    const documents = [
        { name: "Business Registration", status: "reviewing", icon: Building },
        { name: "Tax ID Certificate", status: "reviewing", icon: FileText },
        { name: "Bank Statement", status: "reviewing", icon: FileText },
        { name: "Identity Verification", status: "reviewing", icon: User }
    ];

    const faqs = [
        {
            question: "How long does the approval process take?",
            answer: "The approval process typically takes 2-5 business days. We'll notify you via email once your application has been reviewed."
        },
        {
            question: "What documents do I need to provide?",
            answer: "You'll need business registration documents, tax identification, recent bank statements, and valid government-issued ID for identity verification."
        },
        {
            question: "Can I start selling before approval?",
            answer: "No, you must wait for full approval before you can list products or process sales on our platform. This ensures compliance with our marketplace policies."
        },
        {
            question: "What happens if my application is rejected?",
            answer: "If rejected, we'll provide detailed feedback on what needs to be corrected. You can resubmit your application with the required changes."
        }
    ];

    const toggleFaq = (index: number) => {
        setExpandedFaq(expandedFaq === index ? null : index);
    };

    return (
        <div className="">
            {/* Header */}
            {/* <header className=" shadow-sm ">
                <div className="mx-auto !px-4 sm:!px-6 lg:!px-8 !py-4">
                    <div className="flex items-center justify-between">
                        <div className="top_wrap">
                            <Link className="logo" href="#">
                                <Image
                                    src={theme === "dark" ? whitelogoimg : darklogoimg}
                                    width={100}
                                    height={100}
                                    alt="logo"
                                />
                            </Link>
                        </div>
                    </div>
                </div>
            </header> */}

            <main className="mx-auto !px-4 sm:!px-6 lg:!px-8 !py-8">
                {/* Status Card */}
                <div className=" rounded-2xl shadow-lg   !p-6 sm:!p-8 !mb-8">
                    <div className="text-center">
                        <div className="relative inline-flex items-center justify-center mb-6">
                            <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-yellow-500 rounded-full flex items-center justify-center relative">
                                <Clock className="w-10 h-10 text-white" />
                                <div className="absolute inset-0 rounded-full border-4 border-orange-300 animate-ping opacity-75"></div>
                                <div className="absolute inset-0 rounded-full border-2 border-orange-400 animate-pulse"></div>
                            </div>
                        </div>

                        <h2 className="!mt-9">Approval Pending</h2>
                        <p className="">Your seller application is being reviewed</p>

                        <div className="bg-gradient-to-r from-orange-200 to-yellow-200 rounded-xl !p-4 inline-block">
                            <div className="flex items-center justify-center !space-x-2 text-orange-700">
                                <AlertCircle className="w-5 h-5 !mr-1" />
                                <span className="font-medium">Estimated time remaining: 2-3 business days</span>
                            </div>
                        </div>

                        {/* <div className="!mt-6">
                            Time elapsed: {formatTime(timeElapsed)}
                        </div> */}
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 !gap-8">
                    {/* Progress Steps */}
                    <div className="lg:!col-span-2">
                        <div className=" rounded-2xl shadow-lg border common_border !p-6 sm:!p-8 !mb-8">
                            <h3 className="!mb-6">Approval Progress</h3>

                            <div className="!space-y-6">
                                {approvalSteps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isReviewing = step.status === 'reviewing';

                                    return (
                                        <div key={step.id} className="relative">
                                            <div className="relative flex !items-start gap-2 !space-x-4 !p-4 rounded-xl transition-all duration-300 common_bg_color common_broder">
                                                <div className="flex-shrink-0 gap-2">
                                                    <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 bg-orange-500 animate-pulse mt-1">
                                                        <Icon className="w-6 h-6 text-white" />
                                                    </div>
                                                </div>

                                                <div className="flex flex-col">
                                                    <p className="text-xl font-semibold m-0!">{step.title}</p>
                                                    <p className="m-0! text-[12px] leading-[1.2]">{step.description}</p>
                                                    <div className="flex items-center !mt-2">
                                                        <Clock className="w-4 h-4 text-[#FF4500] !mr-1" />
                                                        <span className=" text-[#FF4500] font-medium">Under Review</span>
                                                    </div>
                                                </div>
                                                <div className="absolute top-3 right-3">
                                                    <div className="w-2 h-2 bg-[#FF4500] rounded-full animate-ping"></div>
                                                </div>
                                            </div>

                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="!space-y-8">
                        <div className=" rounded-2xl shadow-lg common_border !p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Timeline</h3>

                            <div className="!space-y-4">
                                <div className="flex items-center justify-between !p-3 common_bg_color rounded-lg">
                                    <div className="flex items-center !space-x-2">
                                        <CheckCircle className="w-4 h-4 text-[#FF4500] !mr-1" />
                                        <span className="  text-[#FF4500]">Application Submitted</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between !p-3 common_bg_color rounded-lg">
                                    <div className="flex items-center !space-x-2">
                                        <Clock className="w-4 h-4 text-[#FF4500] !mr-1" />
                                        <span className="font-medium text-[#FF4500]">Under Review</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between !p-3 common_bg_color rounded-lg">
                                    <div className="flex items-center !space-x-2">
                                        <GavelIcon className="w-4 h-4 !mr-1" />
                                        <span className=" font-medium">Final Decision</span>
                                    </div>
                                    <span className=" font-medium">2-3 days</span>
                                </div>
                            </div>
                        </div>

                        {/* Contact Support */}
                        <div className="bg-gradient-to-br from-[#96c4dd] to-[#5fa9d4] rounded-2xl shadow-lg !p-6 text-white">
                            <h3 className="t!mb-4">Need Help?</h3>
                            <p className="!mb-6">Our support team is here to assist you with any questions about your application.</p>

                            <div className="!space-y-3">
                                <button className="w-full cursor-pointer bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg !p-3 transition-all duration-200 hover:scale-105">
                                    <div className="flex items-center justify-center !space-x-2">
                                        <Mail className="w-5 h-5 !mr-1" />
                                        <div className="flex flex-col">
                                            <a
                                                href={`mailto:${email}`}
                                                className="font-medium !mb-0 common_text_color transition-colors"
                                            >
                                                Email Support
                                            </a>
                                        </div>
                                    </div>
                                </button>

                                <button className="w-full  cursor-pointer bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg !p-3 transition-all duration-200 hover:scale-105">
                                    <div className="flex items-center justify-center !space-x-2">
                                        <Phone className="w-5 h-5 !mr-1" />
                                        <div className="flex flex-col">
                                            <a
                                                href={`tel:${contact}`}
                                                className="font-medium !mb-0 common_text_color transition-colors"
                                            >
                                                Call Us
                                            </a>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>


            </main>
        </div>
    );
}

export default PendingPageComponent;