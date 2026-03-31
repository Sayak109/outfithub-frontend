import React, { useState, useEffect } from 'react';
import {
    Clock,
    CheckCircle,
    AlertCircle,
    XCircle,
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
    RefreshCw
} from 'lucide-react';

function ApprovalRejectPageComponent() {
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
    const [timeElapsed, setTimeElapsed] = useState(0);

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
            description: "Issues found with business documents and identity verification",
            icon: FileText,
            status: 'rejected'
        },
        {
            id: 2,
            title: "Background Check",
            description: "Security and compliance verification incomplete",
            icon: Shield,
            status: 'rejected'
        },
        {
            id: 3,
            title: "Final Review",
            description: "Application rejected by our specialist team",
            icon: User,
            status: 'rejected'
        }
    ];

    const documents = [
        { name: "Business Registration", status: "rejected", icon: Building, issue: "Document expired or invalid" },
        { name: "Tax ID Certificate", status: "rejected", icon: FileText, issue: "Information doesn't match records" },
        { name: "Bank Statement", status: "rejected", icon: FileText, issue: "Statement too old or unclear" },
        { name: "Identity Verification", status: "rejected", icon: User, issue: "ID verification failed" }
    ];

    const faqs = [
        {
            question: "Why was my application rejected?",
            answer: "Applications can be rejected for various reasons including incomplete documentation, expired documents, or information that doesn't meet our verification standards. Check the specific issues listed for each document."
        },
        {
            question: "Can I resubmit my application?",
            answer: "Yes, you can resubmit your application after addressing all the issues mentioned. Make sure to provide updated, valid documents that meet our requirements."
        },
        {
            question: "How long do I have to resubmit?",
            answer: "You have 30 days from the rejection date to resubmit your application with corrected documents. After this period, you'll need to start a new application."
        },
        {
            question: "How can I avoid rejection next time?",
            answer: "Ensure all documents are current (within 3 months), clearly readable, and contain all required information. Double-check that personal information matches across all documents."
        }
    ];

    const toggleFaq = (index: number) => {
        setExpandedFaq(expandedFaq === index ? null : index);
    };

    return (
        <div className="">
            {/* Header */}
            {/* <header className="bg-white shadow-sm border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center">
                                <Star className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-xl font-bold text-gray-900">MarketPlace</h1>
                        </div>
                        <div className="text-sm text-gray-500">
                            Application ID: #MP-{Date.now().toString().slice(-6)}
                        </div>
                    </div>
                </div>
            </header> */}

            <main className="mx-auto !px-4 sm:!px-6 lg:!px-8 !py-8">
                {/* Status Card */}
                <div className="rounded-2xl shadow-lg  !p-6 sm:!p-8 !mb-8">
                    <div className="text-center">
                        <div className="relative inline-flex items-center justify-center !mb-6">
                            <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-rose-500 rounded-full flex items-center justify-center relative">
                                <XCircle className="w-10 h-10 text-white" />
                                <div className="absolute inset-0 rounded-full border-4 border-red-300 animate-ping opacity-75"></div>
                                <div className="absolute inset-0 rounded-full border-2 border-red-400 animate-pulse"></div>
                            </div>
                        </div>

                        <h2 className="!mb-2 !mt-5">Application Rejected</h2>
                        <p className="!mb-4">Your seller application has been declined</p>

                        <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-xl !p-4 inline-block">
                            <div className="flex items-center justify-center !space-x-2 text-red-700">
                                <AlertCircle className="w-5 h-5" />
                                <span className="font-medium">Please review the issues below and resubmit</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 !gap-8">
                    {/* Progress Steps */}
                    <div className="lg:col-span-2">
                        <div className="rounded-2xl shadow-lg border border-gray-100 !p-6 sm:!p-8 !mb-8">
                            <h3 className="!mb-6">Rejection Details</h3>

                            <div className="!space-y-6">
                                {approvalSteps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isRejected = step.status === 'rejected';

                                    return (
                                        <div key={step.id} className="relative">

                                            <div className="flex items-start !space-x-4 !p-4 rounded-xl transition-all duration-300 bg-red-50 common_border border-red-200">
                                                <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 bg-red-500">
                                                    <Icon className="w-6 h-6 text-white" />
                                                </div>

                                                <div className="flex-1">
                                                    <h4 className=" text-red-900">
                                                        {step.title}
                                                    </h4>
                                                    <p className=" text-red-600">
                                                        {step.description}
                                                    </p>
                                                    <div className="flex items-center !mt-2">
                                                        <XCircle className="w-4 h-4 text-red-600 !mr-1" />
                                                        <span className="text-xs text-red-600">Rejected</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Document Status */}
                    </div>

                    {/* Sidebar */}
                    <div className="!space-y-8">
                        {/* Timeline */}
                        <div className=" rounded-2xl shadow-lg common_border !p-6">
                            <h3 className=" !mb-4">Timeline</h3>

                            <div className="!space-y-4">
                                <div className="flex items-center justify-between !p-3 bg-green-50 rounded-lg">
                                    <div className="flex items-center !space-x-2">
                                        <CheckCircle className="w-4 h-4 text-green-600" />
                                        <span className=" text-green-900">Application Submitted</span>
                                    </div>
                                    {/* <span className=" text-green-600">3 days ago</span> */}
                                </div>

                                <div className="flex items-center justify-between !p-3 bg-yellow-50 rounded-lg">
                                    <div className="flex items-center !space-x-2">
                                        <CheckCircle className="w-4 h-4 text-yellow-600" />
                                        <span className="text-yellow-900">Review Completed</span>
                                    </div>
                                    {/* <span className=" text-yellow-600">1 day ago</span> */}
                                </div>

                                <div className="flex items-center justify-between !p-3 bg-red-50 rounded-lg">
                                    <div className="flex items-center !space-x-2">
                                        <XCircle className="w-4 h-4 text-red-600" />
                                        <span className="text-sm font-medium text-red-900">Application Rejected</span>
                                    </div>
                                    {/* <span className="text-xs text-red-600">Today</span> */}
                                </div>
                            </div>
                        </div>

                        {/* Contact Support */}
                        <div className="bg-gradient-to-br from-red-600 to-rose-600 rounded-2xl shadow-lg !p-6 text-white">
                            <h3 className="!mb-4">Need Help?</h3>
                            <p className="text-red-100 !mb-6">Our support team can help you understand the rejection reasons and guide you through resubmission.</p>

                            <div className="!space-y-3">

                                <button className="w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg !p-3 transition-all duration-200 hover:scale-105">
                                    <div className="flex items-center justify-center !space-x-2">
                                        <Mail className="w-5 h-5" />
                                        <span className="font-medium">Email Support</span>
                                    </div>
                                </button>

                                <button className="w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg !p-3 transition-all duration-200 hover:scale-105">
                                    <div className="flex items-center justify-center !space-x-2">
                                        <Phone className="w-5 h-5" />
                                        <span className="font-medium">Call Us</span>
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

export default ApprovalRejectPageComponent;