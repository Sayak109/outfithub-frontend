'use client';

import ClientLayout from '@/components/clientComponents/Layout/page';
import ValidSellerGuard from '@/components/clientComponents/ValidSellerGuard';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonSelect from '@/components/CommonComponent/CommonInput/CommonSelectDropwown';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { get, post } from '@/lib/api';
import { decryptData, isValidHex } from '@/lib/common';
import { FontsList } from '@/lib/seed.enum';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { Check, Copy, ExternalLink, Store } from 'lucide-react';
import React, { useEffect, useState } from 'react'


export default function SellerStoreFront() {
    return (
        <ClientLayout>
            <ValidSellerGuard>
                < StoreFront />
            </ValidSellerGuard>
        </ClientLayout>

    );
}


interface MetaDetails {
    meta_title: string;
    meta_keyword: string;
    meta_description: string;
};

interface MetadataState {
    // title: string;
    // description: string;
    applicationName: string;
    author: {
        name: string;
        url: string;
    };
    generator: string;
    // keywords: string[];
    referrer: string;
    themeColor: string;
    colorScheme: string;
    viewport: string;
    creator: string;
    publisher: string;
    openGraph: {
        title: string;
        description: string;
        url: string;
        siteName: string;
        image: {
            url: string;
            width: number;
            height: number;
            alt: string;
        };
        locale: string;
        type: string;
    };
    twitter: {
        card: string;
        title: string;
        description: string;
        creator: string;
        image: string;
    };
    verification: {
        google: string;
        yandex: string;
        yahoo: string;
    };
    alternates: {
        canonical: string;
        languages: {
            enUS: string;
            esES: string;
        };
    };
    icons: {
        icon: string;
        shortcut: string;
        apple: string;
    };
    manifest: string;
    appleWebApp: {
        capable: boolean;
        title: string;
        statusBarStyle: string;
    };
    robots: {
        index: boolean;
        follow: boolean;
        nocache: boolean;
    };
    formatDetection: {
        email: boolean;
        address: boolean;
        telephone: boolean;
    };
}

const StoreFront = () => {
    const [sellerProfile, setSellerProfile] = useState<any>({});
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [allFonts, setAllFonts] = useState<any>(null);
    const staticLink = process.env.NEXT_PUBLIC_FRONTEND_URL !== undefined && process.env.NEXT_PUBLIC_FRONTEND_URL !== null ? process.env.NEXT_PUBLIC_FRONTEND_URL : ''
    const [editForm, setEditForm] = useState({
        primary_colour: '',
        secondary_colour: '',
        font: '',
        link: '',
    });

    useEffect(() => {
        const fonts = FontsList.map((font) => ({
            label: font.title,
            value: font.title,
        }));
        setAllFonts(fonts);
    }, []);

    console.log(allFonts, "sdfdsfsdfsdfhsfwerwurw")


    const [metaDetails, setMetaDetails] = useState<MetaDetails>({
        meta_title: '',
        meta_keyword: '',
        meta_description: '',
    })


    const [metadata, setMetadata] = useState<MetadataState | any>({
        // title: '',
        // description: '',
        applicationName: '',
        author: {
            name: '',
            url: ''
        },
        generator: '',
        // keywords: [],
        referrer: '',
        themeColor: '',
        colorScheme: '',
        viewport: '',
        creator: '',
        publisher: '',
        openGraph: {
            title: '',
            description: '',
            url: '',
            siteName: '',
            image: {
                url: '',
                width: 1200,
                height: 630,
                alt: ''
            },
            locale: 'en-US',
            type: ''
        },
        twitter: {
            card: '',
            title: '',
            description: '',
            creator: '',
            image: ''
        },
        verification: {
            google: '',
            yandex: '',
            yahoo: ''
        },
        alternates: {
            canonical: '',
            languages: {
                enUS: '',
                esES: ''
            }
        },
        icons: {
            icon: '',
            shortcut: '',
            apple: ''
        },
        manifest: '',
        appleWebApp: {
            capable: false,
            title: '',
            statusBarStyle: ''
        },
        robots: {
            index: true,
            follow: true,
            nocache: true
        },
        formatDetection: {
            email: false,
            address: false,
            telephone: false
        }
    });
    const resetToDefaults = () => {
        setMetadata({

            applicationName: '',
            author: {
                name: '',
                url: ''
            },
            generator: '',
            referrer: '',
            themeColor: '',
            colorScheme: '',
            viewport: '',
            creator: '',
            publisher: '',
            openGraph: {
                title: '',
                description: '',
                url: '',
                siteName: '',
                image: {
                    url: '',
                    width: 1200,
                    height: 630,
                    alt: ''
                },
                locale: 'en-US',
                type: ''
            },
            twitter: {
                card: '',
                title: '',
                description: '',
                creator: '',
                image: ''
            },
            verification: {
                google: '',
                yandex: '',
                yahoo: ''
            },
            alternates: {
                canonical: '',
                languages: {
                    enUS: '',
                    esES: ''
                }
            },
            icons: {
                icon: '',
                shortcut: '',
                apple: ''
            },
            manifest: '',
            appleWebApp: {
                capable: false,
                title: '',
                statusBarStyle: ''
            },
            robots: {
                index: false,
                follow: false,
                nocache: false
            },
            formatDetection: {
                email: false,
                address: false,
                telephone: false
            }
        });
    };



    const updateField = (path: string, value: any) => {
        setMetadata((prev: any) => {
            const keys = path.split(".");

            // recursive helper
            const updateRecursively = (obj: any, depth: number): any => {
                if (depth === keys.length - 1) {
                    return { ...obj, [keys[depth]]: value };
                }
                return {
                    ...obj,
                    [keys[depth]]: updateRecursively(obj[keys[depth]], depth + 1),
                };
            };

            return updateRecursively(prev, 0);
        });
    };


    const BooleanInput: React.FC<{ value: boolean; onChange: (value: boolean) => void }> = ({ value, onChange }) => (
        <select
            value={value?.toString()}
            onChange={(e) => onChange(e.target.value === 'true')}
            className=" border-none outline-none text-purple-400 font-mono"
        >
            <option value="true">true</option>
            <option value="false">false</option>
        </select>
    );

    const formatColor = (color: any) => {
        // Ensure color starts with #
        return color.startsWith('#') ? color?.split('#')?.[1] : `#${color}`;
    };

    const fullLink = `${staticLink}/${editForm.link}`;

    const [copied, setCopied] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const handleCopy = async () => {
        if (!fullLink) return;

        try {
            // Check if the Clipboard API is available
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(fullLink);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } else {
                // Fallback for browsers that don't support clipboard API
                const textArea = document.createElement('textarea');
                textArea.value = fullLink;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }
        } catch (err) {
            console.error('Failed to copy: ', err);
            // Fallback for browsers that don't support clipboard API
            const textArea = document.createElement('textarea');
            textArea.value = fullLink;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };


    const handleLinkClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (fullLink) {
            window.open(fullLink, '_blank', 'noopener,noreferrer');
        }
    };

    // const handleChange = (e: any) => {
    //     const { name, value } = e.target;
    //     let formattedValue = value.startsWith('#') ? value : `${value}`;
    //     // Validate hex code for color fields
    //     if (name === 'primary_colour' || name === 'secondary_colour') {
    //         if (formattedValue?.length > 7) {
    //             if (!isValidHex(formattedValue)) {
    //                 setEditErrors((prev: any) => ({ ...prev, [name]: 'Invalid hex code' }));
    //                 return; // Stop processing if the hex code is invalid
    //             }
    //         } else {
    //             setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
    //         }
    //     }

    //     setEditForm((f) => ({ ...f, [name]: value }));
    //     setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
    // };

    // const handleChange = (e: any) => {
    //     const { name, value } = e.target;

    //     // Ensure the value starts with #
    //     let formattedValue = value.startsWith('#') ? value : `#${value}`;

    //     // Validate hex code for color fields
    //     if (name === 'primary_colour' || name === 'secondary_colour') {
    //         // Check if the value is empty or has invalid length
    //         if (formattedValue.length > 7) {
    //             if (!isValidHex(formattedValue)) {
    //                 setEditErrors((prev: any) => ({ ...prev, [name]: 'Invalid hex code' }));
    //                 return; // Stop processing if the hex code is invalid
    //             }
    //         } else if (formattedValue.length === 0) {
    //             // Allow empty input
    //             setEditForm((f) => ({ ...f, [name]: '' }));
    //             return;
    //         } else {
    //             setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
    //         }
    //     }

    //     // Update the state with the formatted value without the leading #
    //     setEditForm((f) => ({ ...f, [name]: formattedValue.slice(1) })); // Store without #
    //     setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
    // };

    const handleChange = (e: any) => {
        const { name, value } = e.target;

        // Ensure the value starts with #
        const formattedValue = value.startsWith('#') ? value : `#${value}`;

        // Validate hex code for color fields
        if (name === 'primary_colour' || name === 'secondary_colour') {
            if (formattedValue.length > 7) {
                if (!isValidHex(formattedValue)) {
                    setEditErrors((prev: any) => ({ ...prev, [name]: 'Invalid hex code' }));
                    return; // Stop processing if the hex code is invalid
                }
            } else if (formattedValue.length === 0) {
                // Allow empty input
                setEditForm((f) => ({ ...f, [name]: '' }));
                return;
            } else {
                setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
            }
        }

        // Update the state with the formatted value without the leading #
        if (name === 'link') {
            // Extract the substring after the staticLink
            let newValue = value.replace(staticLink, '');

            // Remove leading slashes if any
            newValue = newValue.replace(/^\/+/, ''); // Remove leading slashes

            // Debugging: Log the newValue to check what it contains
            console.log('Extracted newValue:', newValue);

            if (newValue?.includes("admin")) {
                setEditForm((f) => ({ ...f, [name]: newValue }));
                setEditErrors((prev: any) => ({ ...prev, [name]: 'Cannot add terms admin' }));
                return; // Stop processing if the input is invalid
            }

            // Validate the newValue to only allow alphanumeric characters and hyphens
            const isValidLink = /^[a-zA-Z0-9-]*$/.test(newValue);

            // Debugging: Log the validation result
            console.log('Is valid link:', isValidLink);

            if (!isValidLink) {
                setEditErrors((prev: any) => ({ ...prev, [name]: 'Only letters, numbers, and hyphens are allowed.' }));
                return; // Stop processing if the input is invalid
            }

            setEditForm((f) => ({ ...f, [name]: newValue })); // Store only the part after the staticLink
        } else {
            setEditForm((f) => ({ ...f, [name]: formattedValue.slice(1) })); // Store without #
        }

        setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
    };







    const fetchSellerProfile = async () => {
        try {
            const profileData = await get("/seller/profile")
            const data = (decryptData(profileData.data.data))
            setSellerProfile(data)
            console.log(data, 'FontsListdfgdfg')
            const linkSlug = data.sellerStoreFront.link?.split("=").pop() || "";
            setEditForm({
                primary_colour: formatColor(data?.sellerStoreFront?.primary_colour),
                secondary_colour: formatColor(data?.sellerStoreFront?.secondary_colour),
                font: data.sellerStoreFront.font || "",
                link: linkSlug || "",
            });

            setMetaDetails({
                meta_title: data?.meta_data?.meta_title || "",
                meta_keyword: data?.meta_data?.meta_keyword || "",
                meta_description: data?.meta_data?.meta_description || "",
            });

            // setMetaDetails(data?.meta_data !== null ? {})
            setMetadata(data?.meta_data !== null ? data?.meta_data?.other_meta : metadata);

        } catch (error) {
            console.log(error, "sjhfsdjhfsdjfsjfsdhf")
            // _ERROR("Failed to fetch seller data.")
        }
    }
    useEffect(() => {
        fetchSellerProfile()
    }, []);

    const newErrors: Record<string, string> = {};
    const handleSave = async () => {
        if (!editForm.primary_colour) newErrors.primary_colour = "Primary colour is required";
        if (!editForm.secondary_colour) newErrors.secondary_colour = "Secondary colour is required";
        if (!editForm.font) newErrors.font = "Font is required";
        if (!editForm.link) newErrors.link = "Page link is required";
        if (editForm?.link?.includes("admin")) {
            setEditErrors((prev: any) => ({ ...prev, link: 'Cannot add terms admin' }));
            return;
        }
        if (Object.keys(newErrors).length > 0) {
            setEditErrors(newErrors);
            return;
        }
        setEditErrors({});
        setLoading(true);
        try {

            const sellerId = sellerProfile.id;
            const slug = editForm.link;

            const fullLink = `${staticLink}/?_id=${sellerId}&link=${slug}`;
            const payload = {
                ...editForm,
                primary_colour: `#${editForm.primary_colour}`,
                secondary_colour: `#${editForm.secondary_colour}`,
                link: slug,
                meta_title: metaDetails?.meta_title,
                meta_keyword: metaDetails?.meta_keyword,
                meta_description: metaDetails?.meta_description,
                other_meta: JSON.stringify(metadata)
            };

            console.log(payload, 'payloadfjbsdjkfjh')
            // return
            const response = await post('/seller/store-front', payload);
            const result = response.data;

            if (!response.data.success) {
                _ERROR(result.message || "Failed to save settings.");
            } else {
                _SUCCESS("Storefront settings updated.");
                fetchSellerProfile()
            }
        } catch (error) {
            _ERROR("An error occurred while saving.");
        } finally {
            setLoading(false);
        }
    };



    return (
        <>
            <div className="!px-2 !py-4">
                <h2 className='heading'><Store />Store Front</h2>
                <div className="cardbox">
                    <div className="form_wrap">
                        <div className="wraper">
                            <div className="box">
                                <CommonInput
                                    label='Primary colour'
                                    name='primary_colour'
                                    value={`#${editForm.primary_colour}`}
                                    onChange={handleChange}
                                    type='text'
                                    requiredField
                                    error={editErrors.primary_colour}
                                    errorMessage={editErrors.primary_colour}

                                />
                                <span className="absolute top-[10px] right-[10px]">
                                    <input type="color" value={`#${editForm.primary_colour}`} onChange={handleChange} name='primary_colour' className='rounded-full h-6 w-6' />
                                </span>
                            </div>
                            <div className="box">
                                <CommonInput
                                    label='Secondary colour'
                                    name='secondary_colour'
                                    value={`#${editForm.secondary_colour}`}
                                    onChange={handleChange}
                                    type='text'
                                    requiredField
                                    error={editErrors.secondary_colour}
                                    errorMessage={editErrors.secondary_colour}
                                />
                                <span className="absolute top-[10px] right-[10px]">
                                    <input type="color" value={`#${editForm.secondary_colour}`} onChange={handleChange} name='secondary_colour' className='rounded-full h-6 w-6' />
                                </span>
                            </div>
                        </div>
                        <div className="wraper">
                            <CommonSelect
                                label='Font'
                                name='font'
                                value={editForm.font}
                                onChange={handleChange}
                                error={editErrors.font}
                                errorMessage={editErrors.font}
                                options={allFonts && allFonts?.length > 0 && allFonts}
                                requiredField
                            />

                            <CommonInput
                                label='Page link'
                                name='link'
                                value={`${staticLink}/${editForm.link}`}
                                onChange={handleChange}
                                type='text'
                                requiredField
                                error={editErrors.link}
                                errorMessage={editErrors.link}
                            />
                        </div>
                        <div className="!mt-5">
                            <div className="flex  items-center gap-3 !p-4 common_border rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
                                <div className="flex items-center justify-center w-10 h-10  rounded-full">
                                    <i className="fa-solid fa-store"></i>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="uppercase tracking-wide !mb-1 text-[12px]">
                                        Storefront Link
                                    </p>
                                    <button
                                        onClick={handleLinkClick}
                                        onMouseEnter={() => setIsHovering(true)}
                                        onMouseLeave={() => setIsHovering(false)}
                                        className="flex items-center gap-2 text-[var(--sk-secondary-color)] cursor-pointer transition-colors duration-200 group"
                                    >
                                        <span className="truncate font-medium">{fullLink}</span>
                                        <i className={`fa-solid fa-up-right-from-square w-4 h-4 flex-shrink-0 transition-transform duration-200 ${isHovering ? 'translate-x-0.5 -translate-y-0.5' : ''
                                            }`}></i>
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 ${copied
                                            ? 'success'
                                            : ''
                                            }`}
                                        title={copied ? "Copied!" : "Copy link"}
                                    >
                                        {copied ? (
                                            <i className="fa-solid fa-check"></i>
                                        ) : (
                                            <i className="fa-solid fa-copy cursor-pointer"></i>
                                        )}
                                    </button>

                                    {copied && (
                                        <span className="text-[var(--sk-success-color)] animate-pulse">
                                            Copied!
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* =============================================== Meta Details ====================================================================== */}



                            <div className='flex flex-col gap-2'>
                                <CommonInput
                                    name='metatitle'
                                    label='Meta Title'
                                    value={metaDetails.meta_title}
                                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_title: e.target.value })}
                                    type="text"
                                    // error={metaTitleError !== ""}
                                    // errorMessage={metaTitleError}
                                    inputClass=' common_text_color '
                                    className='!mt-5 !mb-3'
                                />

                                <CommonTextarea
                                    name='metakeyWord'
                                    label='Meta Keyword (Comma separated)'
                                    value={metaDetails?.meta_keyword}
                                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_keyword: e.target.value })}
                                    className=''
                                    rows={4}
                                // error={metaDescriptionError !== ""}
                                // errorMessage={metaDescriptionError}
                                // textAreaClass='!rounded-lg'
                                />
                                <CommonTextarea
                                    name='metadescription'
                                    label='Meta Description'
                                    value={metaDetails?.meta_description}
                                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_description: e.target.value })}
                                    className=''
                                    rows={4}
                                // error={metaKeywordError !== ""}
                                // errorMessage={metaKeywordError}
                                // textAreaClass='!rounded-lg'
                                />

                                <p className="!mb-0">Other Metadata</p>
                                <div className="rounded-lg !p-2 font-mono text-sm overflow-x-auto common_border h-[60vh]">
                                    <div className="">{`{`}</div>

                                    {/* Basic Fields */}
                                    <div className="!ml-4">
                                        {/* <div className="flex items-center">
                                                                                <span className="text-[var(--sk-secondary-color)]">title</span>
                                            
                                                                                <input
                                                                                    type="text"
                                                                                    value={metadata.title}
                                                                                    onChange={(e) => updateField('title', e.target.value)}
                                                                                    className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                                                />
                                            
                                                                            </div> */}

                                        {/* <div className="flex items-center !mt-2">
                                                                                <span className="text-[var(--sk-secondary-color)]">description</span>
                                            
                                                                                <input
                                                                                    type="text"
                                                                                    value={metadata.description}
                                                                                    onChange={(e) => updateField('description', e.target.value)}
                                                                                    className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                                                />
                                            
                                                                            </div> */}

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">applicationName</span>

                                            {/* <TextInput value={metadata.applicationName} onChange={(value) => updateField('applicationName', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.applicationName}
                                                onChange={(e) => updateField('applicationName', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        {/* Author Object */}
                                        <div className="mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">author</span>
                                            <span className="">{`: {`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">name</span>

                                                    {/* <TextInput value={metadata.author.name} onChange={(value) => updateField('author.name', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.author?.name}
                                                        onChange={(e) => updateField('author.name', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">url</span>

                                                    {/* <TextInput value={metadata.author.url} onChange={(value) => updateField('author.url', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.author?.url}
                                                        onChange={(e) => updateField('author.url', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">generator</span>

                                            {/* <TextInput value={metadata.generator} onChange={(value) => updateField('generator', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.generator}
                                                onChange={(e) => updateField('generator', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        {/* Keywords Array */}
                                        {/* <div className="mt-2">
                                                                                <span className="text-[var(--sk-secondary-color)]">keywords</span>
                                                                                <span className="">{`: [`}</span>
                                                                                <div className="!ml-4 !mt-2">
                                                                                    {metadata.keywords.map((keyword, index) => (
                                                                                        <div key={index} className="flex items-center !mt-2">
                                            
                                                                                           
                                                                                            <input
                                                                                                type="text"
                                                                                                value={keyword}
                                                                                                onChange={(e) => updateKeywords(index, e.target.value)}
                                                                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                                                            />
                                            
                                                                                            {index < metadata.keywords.length - 1 && <span className=""></span>}
                                                                                            <button
                                                                                                onClick={() => removeKeyword(index)}
                                                                                                className="!ml-2 text-red-400 hover:text-red-300 text-xs"
                                                                                            >
                                                                                                ×
                                                                                            </button>
                                                                                        </div>
                                                                                    ))}
                                                                                    <button
                                                                                        onClick={addKeyword}
                                                                                        className="!mt-2 text-[var(--sk-secondary-color)] cursor-pointer font-bold hover:text-[var(--sk-secondary-color)] text-xs"
                                                                                    >
                                                                                        + Add keyword
                                                                                    </button>
                                                                                </div>
                                                                                <span className="">{`],`}</span>
                                                                            </div> */}

                                        {/* More basic fields */}
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">referrer</span>

                                            {/* <TextInput value={metadata.referrer} onChange={(value) => updateField('referrer', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.referrer}
                                                onChange={(e) => updateField('referrer', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">themeColor</span>

                                            {/* <TextInput value={metadata.themeColor} onChange={(value) => updateField('themeColor', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.themeColor}
                                                onChange={(e) => updateField('themeColor', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">colorScheme</span>

                                            {/* <TextInput value={metadata.colorScheme} onChange={(value) => updateField('colorScheme', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.colorScheme}
                                                onChange={(e) => updateField('colorScheme', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">viewport</span>

                                            {/* <TextInput value={metadata.viewport} onChange={(value) => updateField('viewport', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata?.viewport}
                                                onChange={(e) => updateField('viewport', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">creator</span>

                                            {/* <TextInput value={metadata.creator} onChange={(value) => updateField('creator', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.creator}
                                                onChange={(e) => updateField('creator', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">publisher</span>

                                            {/* <TextInput value={metadata.publisher} onChange={(value) => updateField('publisher', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.publisher}
                                                onChange={(e) => updateField('publisher', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        {/* OpenGraph Object */}
                                        <div className="mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">openGraph</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">title</span>

                                                    {/* <TextInput value={metadata.openGraph.title} onChange={(value) => updateField('openGraph.title', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.openGraph?.title}
                                                        onChange={(e) => updateField('openGraph.title', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">description</span>

                                                    {/* <TextInput value={metadata.openGraph.description} onChange={(value) => updateField('openGraph.description', value)} className="w-64" /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.openGraph?.description}
                                                        onChange={(e) => updateField('openGraph.description', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">url</span>

                                                    {/* <TextInput value={metadata.openGraph.url} onChange={(value) => updateField('openGraph.url', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.openGraph?.url}
                                                        onChange={(e) => updateField('openGraph.url', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">siteName</span>

                                                    {/* <TextInput value={metadata.openGraph.siteName} onChange={(value) => updateField('openGraph.siteName', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.openGraph?.siteName}
                                                        onChange={(e) => updateField('openGraph.siteName', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>

                                                {/* OpenGraph Image Object */}
                                                <div className="mt-1">
                                                    <span className="text-[var(--sk-secondary-color)]">image</span>
                                                    <span className="">: {`{`}</span>
                                                    <div className="!ml-4 !mt-2">
                                                        <div className="flex items-center">
                                                            <span className="text-[var(--sk-secondary-color)]">url</span>

                                                            {/* <TextInput value={metadata.openGraph.image.url} onChange={(value) => updateField('openGraph.image.url', value)} /> */}
                                                            <input
                                                                type="text"
                                                                value={metadata?.openGraph?.image?.url}
                                                                onChange={(e) => updateField('openGraph.image.url', e.target.value)}
                                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                            />

                                                        </div>
                                                        <div className="flex items-center !mt-2">
                                                            <span className="text-[var(--sk-secondary-color)]">width</span>
                                                            <span className="">: </span>
                                                            {/* <NumberInput value={metadata.openGraph.image.width} onChange={(value) => updateField('openGraph.image.width', value)} /> */}
                                                            <input
                                                                type="number"
                                                                value={metadata?.openGraph?.image?.width}
                                                                onChange={(e) => updateField('openGraph.image.width', parseInt(e.target.value) || "")}
                                                                className="common_bodybg_color border-none outline-none text-blue-400 font-mono w-20 !px-2 rounded-[5px]"
                                                            />
                                                            <span className=""></span>
                                                        </div>
                                                        <div className="flex items-center !mt-2">
                                                            <span className="text-[var(--sk-secondary-color)]">height</span>
                                                            <span className="">: </span>
                                                            {/* <NumberInput value={metadata.openGraph.image.height} onChange={(value) => updateField('openGraph.image.height', value)} /> */}
                                                            <input
                                                                type="number"
                                                                value={metadata?.openGraph?.image?.height}
                                                                onChange={(e) => updateField('openGraph.image.height', parseInt(e.target.value) || "")}
                                                                className="common_bodybg_color border-none outline-none text-blue-400 font-mono w-20 !px-2 rounded-[5px]"
                                                            />
                                                            <span className=""></span>
                                                        </div>
                                                        <div className="flex items-center !mt-2">
                                                            <span className="text-[var(--sk-secondary-color)]">alt</span>

                                                            {/* <TextInput value={metadata.openGraph.image.alt} onChange={(value) => updateField('openGraph.image.alt', value)} /> */}
                                                            <input
                                                                type="text"
                                                                value={metadata?.openGraph?.image.alt}
                                                                onChange={(e) => updateField('openGraph.image.alt', e.target.value)}
                                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                            />

                                                        </div>
                                                    </div>
                                                    <span className=""></span>
                                                </div>

                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">locale</span>

                                                    {/* <TextInput value={metadata.openGraph.locale} onChange={(value) => updateField('openGraph.locale', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.openGraph?.locale}
                                                        onChange={(e) => updateField('openGraph.locale', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">type</span>

                                                    {/* <TextInput value={metadata.openGraph.type} onChange={(value) => updateField('openGraph.type', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.openGraph?.type}
                                                        onChange={(e) => updateField('openGraph.type', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        {/* Twitter Object */}
                                        <div className="mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">twitter</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">card</span>

                                                    {/* <TextInput value={metadata.twitter.card} onChange={(value) => updateField('twitter.card', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.twitter?.card}
                                                        onChange={(e) => updateField('twitter.card', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">title</span>

                                                    {/* <TextInput value={metadata.twitter.title} onChange={(value) => updateField('twitter.title', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.twitter?.title}
                                                        onChange={(e) => updateField('twitter.title', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">description</span>

                                                    {/* <TextInput value={metadata.twitter.description} onChange={(value) => updateField('twitter.description', value)} className="w-64" /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.twitter?.description}
                                                        onChange={(e) => updateField('twitter.description', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">creator</span>

                                                    {/* <TextInput value={metadata.twitter.creator} onChange={(value) => updateField('twitter.creator', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.twitter?.creator}
                                                        onChange={(e) => updateField('twitter.creator', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">image</span>

                                                    {/* <TextInput value={metadata.twitter.image} onChange={(value) => updateField('twitter.image', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.twitter?.image}
                                                        onChange={(e) => updateField('twitter.image', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        {/* Verification Object */}
                                        <div className="mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">verification</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">google</span>

                                                    {/* <TextInput value={metadata.verification.google} onChange={(value) => updateField('verification.google', value)} className="w-64" /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.verification?.google}
                                                        onChange={(e) => updateField('verification.google', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">yandex</span>

                                                    {/* <TextInput value={metadata.verification.yandex} onChange={(value) => updateField('verification.yandex', value)} className="w-64" /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.verification?.yandex}
                                                        onChange={(e) => updateField('verification.yandex', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">yahoo</span>

                                                    {/* <TextInput value={metadata.verification.yahoo} onChange={(value) => updateField('verification.yahoo', value)} className="w-64" /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.verification?.yahoo}
                                                        onChange={(e) => updateField('verification.yahoo', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        {/* Alternates Object */}
                                        <div className="!mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">alternates</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">canonical</span>

                                                    {/* <TextInput value={metadata.alternates.canonical} onChange={(value) => updateField('alternates.canonical', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.alternates?.canonical}
                                                        onChange={(e) => updateField('alternates.canonical', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="!mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">languages</span>
                                                    <span className="">: {`{`}</span>
                                                    <div className="!ml-4 !mt-2">
                                                        <div className="flex items-center">
                                                            <span className="text-[var(--sk-secondary-color)]">{`'en-US'`}</span>

                                                            {/* <TextInput value={metadata.alternates.languages.enUS} onChange={(value) => updateField('alternates.languages.enUS', value)} /> */}
                                                            <input
                                                                type="text"
                                                                value={metadata?.alternates?.languages.enUS}
                                                                onChange={(e) => updateField('alternates.languages.enUS', e.target.value)}
                                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                            />

                                                        </div>
                                                        <div className="flex items-center !mt-2">
                                                            <span className="text-[var(--sk-secondary-color)]">{`'es-ES'`}</span>

                                                            {/* <TextInput value={metadata.alternates.languages.esES} onChange={(value) => updateField('alternates.languages.esES', value)} /> */}
                                                            <input
                                                                type="text"
                                                                value={metadata?.alternates?.languages?.esES}
                                                                onChange={(e) => updateField('alternates.languages.esES', e.target.value)}
                                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                            />

                                                        </div>
                                                    </div>
                                                    <span className="">{`}`}</span>
                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        {/* Icons Object */}
                                        <div className="mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">icons</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">icon</span>

                                                    {/* <TextInput value={metadata.icons.icon} onChange={(value) => updateField('icons.icon', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.icons?.icon}
                                                        onChange={(e) => updateField('icons.icon', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">shortcut</span>

                                                    {/* <TextInput value={metadata.icons.shortcut} onChange={(value) => updateField('icons.shortcut', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.icons?.shortcut}
                                                        onChange={(e) => updateField('icons.shortcut', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">apple</span>

                                                    {/* <TextInput value={metadata.icons.apple} onChange={(value) => updateField('icons.apple', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.icons?.apple}
                                                        onChange={(e) => updateField('icons.apple', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">manifest</span>

                                            {/* <TextInput value={metadata.manifest} onChange={(value) => updateField('manifest', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata?.manifest}
                                                onChange={(e) => updateField('manifest', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        {/* Apple Web App Object */}
                                        <div className="mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">appleWebApp</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">capable</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.appleWebApp?.capable} onChange={(value) => updateField('appleWebApp.capable', value)} />
                                                    <span className="">,</span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">title</span>

                                                    {/* <TextInput value={metadata.appleWebApp.title} onChange={(value) => updateField('appleWebApp.title', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.appleWebApp?.title}
                                                        onChange={(e) => updateField('appleWebApp.title', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">statusBarStyle</span>

                                                    {/* <TextInput value={metadata.appleWebApp.statusBarStyle} onChange={(value) => updateField('appleWebApp.statusBarStyle', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata?.appleWebApp?.statusBarStyle}
                                                        onChange={(e) => updateField('appleWebApp.statusBarStyle', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        {/* Robots Object */}
                                        <div className="!mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">robots</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">index</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.robots?.index} onChange={(value) => updateField('robots.index', value)} />
                                                    <span className="">,</span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">follow</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.robots?.follow} onChange={(value) => updateField('robots.follow', value)} />
                                                    <span className="">,</span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">nocache</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.robots?.nocache} onChange={(value) => updateField('robots.nocache', value)} />
                                                </div>
                                            </div>
                                            <span className="">{`},`}</span>
                                        </div>

                                        {/* Format Detection Object */}
                                        <div className="!mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">formatDetection</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">email</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.formatDetection?.email} onChange={(value) => updateField('formatDetection.email', value)} />
                                                    <span className="">,</span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">address</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.formatDetection?.address} onChange={(value) => updateField('formatDetection.address', value)} />
                                                    <span className="">,</span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">telephone</span>
                                                    <span className="">: </span>
                                                    <BooleanInput value={metadata?.formatDetection?.telephone} onChange={(value) => updateField('formatDetection.telephone', value)} />
                                                </div>
                                            </div>
                                            <span className="">{`}`}</span>
                                        </div>

                                    </div>
                                    <div className="">{`}`}</div>
                                </div>
                            </div>



                        </div>
                        <div className="storefrontsubmitbox !w-full flex justify-end !mt-6">
                            <button
                                className="common_btn2"
                                onClick={handleSave}
                                disabled={loading}
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>

    )
}
