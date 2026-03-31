"use client";

import { useEffect, useState } from 'react';
import {
    ArrowLeft,
    CreditCard,
    Shield,
    Truck,
    Users,
    Settings,
    HelpCircle,
    ChevronRight
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/clientComponents/Accordions/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/clientComponents/Cards/card';
import { _ERROR } from '@/lib/toastStyles';
import { get } from '@/lib/api';

export default function FAQPage() {
    const [selectedCategory, setSelectedCategory] = useState<any>(null);
    const [faqs, setFaqs] = useState([]);

    const fetchFaqs = async () => {
        try {
            const res = await get(`/faq/client`);
            if (res?.data?.success) {
                setFaqs(res.data.data)
                setSelectedCategory(res.data.data[0])
            }
        } catch (error) {
            _ERROR("Failed to fetch faqs.")
        }
    }
    useEffect(() => {
        fetchFaqs();
    }, []);

    console.log(selectedCategory, "selectedCategorysfsdf")

    const handleBackToCategories = () => {
        setSelectedCategory(null);
    };
    console.log("selectedCategory", selectedCategory);

    // if (selectedCategory) {
    //     return (
    //         <div className="min-h-screen bg-gradient-to-br">
    //             <div className="!px-4 !py-12 !w-full">
    //                 <div className="flex items-center !mb-8 ">
    //                     <button
    //                         onClick={handleBackToCategories}
    //                         className="flex items-center gap-2 transition-colors common_border rounded-md cursor-pointer !px-2 !py-1"
    //                     >
    //                         <ArrowLeft className="!h-4 !w-4" />
    //                         <span>Back</span>
    //                     </button>
    //                 </div>

    //                 <div className="flex flex-col gap-2 !mb-6">
    //                     <div className="flex gap-2">
    //                         <span className="text-xl">{selectedCategory.name}</span>
    //                     </div>
    //                     <div className="flex gap-2">
    //                         <span className="text-lg">{selectedCategory.desc}</span>
    //                     </div>
    //                 </div>
    //                 <div className="!space-y-4">
    //                     <Accordion type="single" collapsible className="!space-y-3 !w-full">
    //                         {selectedCategory.FAQ.map((faq: any) => (
    //                             <AccordionItem
    //                                 key={faq.id}
    //                                 value={faq.id}
    //                                 className="border-none !w-full"
    //                             >
    //                                 <Card className="!w-full overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
    //                                     <AccordionTrigger className="!px-6 !pt-2 hover:no-underline transition-colors text-left text-xl font-semibold">
    //                                         <span className="font-medium">{faq.question}</span>
    //                                     </AccordionTrigger>
    //                                     <AccordionContent className="!px-6">
    //                                         <div className="leading-relaxed !mb-4">{faq.answer}</div>
    //                                     </AccordionContent>
    //                                 </Card>
    //                             </AccordionItem>
    //                         ))}
    //                     </Accordion>
    //                 </div>
    //             </div>
    //         </div>
    //     );
    // }

    return (
        <>
            <div className="">
                <div className='flex gap-2 '>
                    <h1 className="heading !mb-2">Frequently Asked Questions</h1>
                </div>
                <div className="!mx-auto !py-4">
                    <div className="common_bg_color rounded-lg shadow-sm !mb-4 overflow-hidden">
                        <div className="!mx-auto flex flex-col lg:flex-row gap-0 ">

                            <div className="w-full lg:w-1/3  !px-0 border-r common_border_color">
                                <div className="flex flex-col ">
                                    {faqs.map((faq: any) => (
                                        <div
                                            key={faq.id}
                                            className={`cursor-pointer hover:-translate-y-1 transition-all border-b common_border_color  !px-2 !py-2 ${selectedCategory?.id === faq.id ? 'bg-[]' : ''}`}
                                            onClick={() => setSelectedCategory(faq)}
                                        >
                                            <div className="flex flex-col">
                                                <div className='gap-3 '>
                                                    <p className={`  mb-1! ${selectedCategory?.id === faq.id ? 'text-[var(--sk-primary-color)] ' : 'common_text_color'} text-left !pl-[10%]`}>{faq.name}</p>
                                                    {/* <p className="m-0! text-[12px] leading-[1.2]">{faq.desc}</p> */}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {selectedCategory && (
                                <div className="w-full lg:w-2/3">
                                    {/* <p className='cardhead !mb-1 !pl-[2%]'>{selectedCategory?.name}</p> */}
                                    <div className="!space-y-1">
                                        <Accordion type="single" collapsible className="!space-y-1 !w-full">
                                            {selectedCategory.FAQ.map((faq: any) => (
                                                <AccordionItem
                                                    key={faq.id}
                                                    value={faq.id}
                                                    className="border-none !w-full"
                                                >
                                                    <div className="!w-full overflow-hidden border-b common_border_color transition-all duration-200">
                                                        <AccordionTrigger className="!px-2 !pt-2 hover:no-underline transition-colors [&>svg]:hidden cursor-pointer">
                                                            <span className={`mb-1! text-[18px] !pl-[2%] common_text_color`}>{faq.question}</span>
                                                            <i className="fa-solid fa-angle-down text-[18px] "></i>
                                                        </AccordionTrigger>
                                                        <AccordionContent className="!px-6">
                                                            <div className="leading-relaxed !mb-4">{faq.answer}</div>
                                                        </AccordionContent>
                                                    </div>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </>
    );
}