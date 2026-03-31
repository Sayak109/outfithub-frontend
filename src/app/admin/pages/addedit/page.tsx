"use client";
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard';
// import CommonEditor from '@/components/CommonComponent/CommonEditor/CommonEditor';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { del, get, patch, post } from '@/lib/api';
import { _SUCCESS } from '@/lib/toastStyles';
import { set } from 'date-fns';
import { Copy, Download, RefreshCw } from 'lucide-react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react'

const AddPages = () => {
    return (
        <AuthGuard>
            <CreatePage />
        </AuthGuard>
    )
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



// ⬇️ Import editor dynamically, disable SSR
const CommonEditor = dynamic(
    () => import('@/components/CommonComponent/CommonEditor/CommonEditor'),
    { ssr: false }
);

interface MetaDetails {
    meta_title: string;
    meta_keyword: string;
    meta_description: string;
};

const CreatePage = () => {
    const [content, setContent] = useState('');
    const [pageTitle, setPageTitle] = useState('');
    const [checkbox, setCheckbox] = useState(false);
    const [footerMenu, setFooterMenu] = useState<any>([]);
    const [selectedSubMenuId, setSelectedSubMenuId] = useState(null)
    const [meunId, setMenuId] = useState("")
    const [seocontent, setSeocontent] = useState('');
    const [pageTitleEror, setPageTitleEror] = useState('');
    const [loading, setLoading] = useState(false);
    const [metaDetails, setMetaDetails] = useState<MetaDetails>({
        meta_title: '',
        meta_keyword: '',
        meta_description: '',
    })
    const [metaTitleError, setMetaTitleError] = useState('');
    const [metaKeywordError, setMetaKeywordError] = useState('');
    const [metaDescriptionError, setMetaDescriptionError] = useState('');


    const router = useRouter();
    const params = useSearchParams().get('slug');
    const id = useSearchParams().get('id');
    console.log(params, "sdfsghfsdhfsdhfsdhfdsfdsfdshfh");

    const [metadata, setMetadata] = useState<MetadataState>({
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



    const updateField = (path: string, value: any) => {
        setMetadata(prev => {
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



    const copyToClipboard = () => {
        navigator.clipboard.writeText(JSON.stringify(metadata, null, 2));
    };

    const downloadJson = () => {
        const blob = new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'metadata.json';
        a.click();
        URL.revokeObjectURL(url);
    };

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

    const TextInput: React.FC<{ value: string; onChange: (value: string) => void; className?: string }> = ({ value, onChange, className = '' }) => (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] ${className}`}
        />
    );

    const NumberInput: React.FC<{ value: number; onChange: (value: number) => void }> = ({ value, onChange }) => (
        <input
            type="number"
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value) || 0)}
            className="common_bodybg_color border-none outline-none text-blue-400 font-mono w-20"
        />
    );

    const BooleanInput: React.FC<{ value: boolean; onChange: (value: boolean) => void }> = ({ value, onChange }) => (
        <select
            value={value.toString()}
            onChange={(e) => onChange(e.target.value === 'true')}
            className=" border-none outline-none text-purple-400 font-mono"
        >
            <option value="true">true</option>
            <option value="false">false</option>
        </select>
    );

    const fetchFooterMenu = async () => {
        try {
            const fetch = await get("/menu/type-by-slug/footer")
            setFooterMenu(fetch?.data?.data?.sub_menu_types)
        } catch (error) {
            console.log(error)
        }
    }
    useEffect(() => {
        if (checkbox) {
            fetchFooterMenu();
        }
        else {
            setFooterMenu([]);
        }
    }, [checkbox]);

    useEffect(() => {
        if (checkbox && footerMenu?.length > 0) {
            setSelectedSubMenuId(footerMenu[0].id);
        } else {
            setSelectedSubMenuId(null);
        }
    }, [checkbox, footerMenu]);

    const getPageDetailsBySlug = async () => {
        try {
            if (params) {
                const res = await get(`/page/${params}`);
                if (res?.data?.success) {
                    console.log(res?.data?.data, "page data");
                    setPageTitle(res?.data?.data?.title);
                    setContent(res?.data?.data?.description);
                    setMetadata(JSON.parse(res?.data?.data?.meta_data?.other_meta));
                    setSelectedSubMenuId(res?.data?.data?.menu_type_id)
                    setMenuId(res?.data?.data?.menu_id)
                    setCheckbox(res?.data?.data?.isInFooter)
                    setMetaDetails({
                        meta_title: res?.data?.data?.meta_data?.meta_title || '',
                        meta_keyword: res?.data?.data?.meta_data?.meta_keyword || '',
                        meta_description: res?.data?.data?.meta_data?.meta_description || '',
                    })
                }
            }
        } catch (error: any) {
            console.log(error)
        }
    }

    useEffect(() => {
        if (params) {
            getPageDetailsBySlug();
        }
    }, [params])

    const submitHandlre = async () => {
        if (!pageTitle || pageTitle?.trim() === '') {
            setPageTitleEror("Please enter title.");
            return
        }
        const payload = {
            "title": pageTitle,
            "description": content,
            "other_meta": JSON.stringify(metadata),
            "meta_title": metaDetails.meta_title,
            "meta_description": metaDetails.meta_description,
            "meta_keyword": metaDetails.meta_keyword,

        }
        setLoading(true);
        try {
            let res: any;
            if (params && id) {
                res = await patch(`/page/${id}`, payload);
                const newPage = res?.data?.data?.data;
                if (selectedSubMenuId && newPage?.id && newPage?.slug) {
                    const menuPayload = {
                        menu_type_id: Number(selectedSubMenuId),
                        menu_item_id: Number(newPage.id),
                        menu_item_type: "page",
                        path: `/page/${newPage.slug}`,
                    };
                    if (checkbox) {
                        await patch(`/menu/${meunId}`, menuPayload);
                    }
                }
                else {
                    await del(`/menu/${meunId}`);
                }
            } else {
                res = await post('/page', payload);
                const newPage = res?.data?.data?.data;
                if (selectedSubMenuId && newPage?.id && newPage?.slug) {
                    const menuPayload = {
                        menu_type_id: Number(selectedSubMenuId),
                        menu_item_id: Number(newPage.id),
                        menu_item_type: "page",
                        path: `/page/${newPage.slug}`,
                    };
                    await post('/menu', menuPayload);
                }
            }

            if (res?.data?.success) {
                _SUCCESS(params && id ? "Page updated successfully." : "Page created successfully.");
                setLoading(false);
                router?.push('/admin/pages');

            }
        } catch (error: any) {
            console.log(error)
        } finally {
            setLoading(false);
        }
    }


    return (
        <AdminLayout>
            <p>{params && id ? "Edit Page" : "Add Page"}</p>

            <div className="cardbox">
                {
                    params !== "home" && params !== "explore" && params !== "search" &&
                    <CommonInput
                        name='pageTitle'
                        label='Title'
                        value={pageTitle}
                        onChange={(e) => { setPageTitle(e.target.value); setPageTitleEror('') }}
                        type="text"
                        error={pageTitleEror !== ""}
                        errorMessage={pageTitleEror}
                        requiredField
                        inputClass='!rounded-lg'
                        className='!mb-3'
                    />
                }
                {
                    params !== "home" && params !== "explore" && params !== "search" &&
                    <>
                        <label className="flex items-center gap-2 !mb-3 text-base cursor-pointer">
                            <input
                                type="checkbox"
                                name="anonymous"
                                checked={checkbox}
                                onChange={(e) => setCheckbox(e.target.checked)}
                                className="cursor-pointer"
                            />
                            Show page in Footer
                        </label>
                        {/* {checkbox && footerMenu?.length > 0 && (
                            <div className="!my-4 border !p-4 rounded w-[25vh]">
                                {footerMenu.map((menu: any) => (
                                    <label key={menu?.id} className="flex items-center gap-2 text-sm !mb-1 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="cursor-pointer"
                                            checked={selectedSubMenuId === menu?.id}
                                            onChange={() => setSelectedSubMenuId(menu?.id)}
                                        />
                                        {menu?.name}
                                    </label>
                                ))}
                            </div>
                        )} */}
                    </>
                }

                {
                    params !== "home" && params !== "explore" && params !== "search" &&
                    <CommonEditor
                        value={content}
                        onChange={(data) => setContent(data)}
                        placeholder="Write something cool..."
                        className="!rounded-lg common_text_color common_bg_color"
                        config={{
                            toolbar: [
                                'undo', 'redo', '|',
                                'heading', '|',
                                'bold', 'italic', 'underline', '|',
                                'link',
                            ],
                        }}
                    />
                }


                {/* =============================================== Meta Details ====================================================================== */}

                <CommonInput
                    name='metatitle'
                    label='Meta Title'
                    value={metaDetails.meta_title}
                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_title: e.target.value })}
                    type="text"
                    error={metaTitleError !== ""}
                    errorMessage={metaTitleError}
                    inputClass='!rounded-lg common_text_color '
                    className='!my-3'
                />

                <CommonTextarea
                    name='metakeyWord'
                    label='Meta Keyword (Comma separated)'
                    value={metaDetails?.meta_keyword}
                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_keyword: e.target.value })}
                    className='!mt-3 !rounded-lg'
                    rows={4}
                    error={metaDescriptionError !== ""}
                    errorMessage={metaDescriptionError}
                    textAreaClass='!rounded-lg'
                />
                <CommonTextarea
                    name='metadescription'
                    label='Meta Description'
                    value={metaDetails?.meta_description}
                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_description: e.target.value })}
                    className='!mt-3 !rounded-lg'
                    rows={4}
                    error={metaKeywordError !== ""}
                    errorMessage={metaKeywordError}
                    textAreaClass='!rounded-lg'
                />


                {/* <CommonTextarea
                    name='seocontent'
                    label='SEO Content'
                    value={seocontent}
                    onChange={(e) => setSeocontent(e.target.value)}
                    className='!mt-3 !rounded-lg'
                    rows={10}
                /> */}



                <div className="!p-0 !mt-2">
                    <div className="!mx-auto">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-bold !mb-2">Other Metadata</p>
                                {/* <p className="">Edit your website metadata in an interactive JSON format</p> */}
                            </div>
                            {/* <div className="flex !space-x-3">
                                <button
                                    onClick={copyToClipboard}
                                    className="flex items-center !space-x-2  hover:bg-blue-700 !px-4 !py-2 rounded-lg transition-colors"
                                >
                                    <Copy size={16} />
                                    <span>Copy JSON</span>
                                </button>
                                <button
                                    onClick={downloadJson}
                                    className="flex items-center !space-x-2 bg-green-600 hover:bg-green-700 !px-4 !py-2 rounded-lg transition-colors"
                                >
                                    <Download size={16} />
                                    <span>Download</span>
                                </button>
                                <button
                                    onClick={resetToDefaults}
                                    className="flex items-center !space-x-2 bg-purple-600 hover:bg-purple-700 !px-4 !py-2 rounded-lg transition-colors"
                                >
                                    <RefreshCw size={16} />
                                    <span>Reset</span>
                                </button>
                            </div> */}
                        </div>

                        <div className="rounded-lg !p-2 font-mono text-sm overflow-x-auto common_border">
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
                                        value={metadata.applicationName}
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
                                                value={metadata.author.name}
                                                onChange={(e) => updateField('author.name', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">url</span>

                                            {/* <TextInput value={metadata.author.url} onChange={(value) => updateField('author.url', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.author.url}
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
                                        value={metadata.generator}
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
                                        value={metadata.referrer}
                                        onChange={(e) => updateField('referrer', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">themeColor</span>

                                    {/* <TextInput value={metadata.themeColor} onChange={(value) => updateField('themeColor', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.themeColor}
                                        onChange={(e) => updateField('themeColor', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">colorScheme</span>

                                    {/* <TextInput value={metadata.colorScheme} onChange={(value) => updateField('colorScheme', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.colorScheme}
                                        onChange={(e) => updateField('colorScheme', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">viewport</span>

                                    {/* <TextInput value={metadata.viewport} onChange={(value) => updateField('viewport', value)} className="w-64" /> */}
                                    <input
                                        type="text"
                                        value={metadata.viewport}
                                        onChange={(e) => updateField('viewport', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">creator</span>

                                    {/* <TextInput value={metadata.creator} onChange={(value) => updateField('creator', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.creator}
                                        onChange={(e) => updateField('creator', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">publisher</span>

                                    {/* <TextInput value={metadata.publisher} onChange={(value) => updateField('publisher', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.publisher}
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
                                                value={metadata.openGraph.title}
                                                onChange={(e) => updateField('openGraph.title', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">description</span>

                                            {/* <TextInput value={metadata.openGraph.description} onChange={(value) => updateField('openGraph.description', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.description}
                                                onChange={(e) => updateField('openGraph.description', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">url</span>

                                            {/* <TextInput value={metadata.openGraph.url} onChange={(value) => updateField('openGraph.url', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.url}
                                                onChange={(e) => updateField('openGraph.url', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">siteName</span>

                                            {/* <TextInput value={metadata.openGraph.siteName} onChange={(value) => updateField('openGraph.siteName', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.siteName}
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
                                                        value={metadata.openGraph.image.url}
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
                                                        value={metadata.openGraph.image.width}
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
                                                        value={metadata.openGraph.image.height}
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
                                                        value={metadata.openGraph.image.alt}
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
                                                value={metadata.openGraph.locale}
                                                onChange={(e) => updateField('openGraph.locale', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">type</span>

                                            {/* <TextInput value={metadata.openGraph.type} onChange={(value) => updateField('openGraph.type', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.type}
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
                                                value={metadata.twitter.card}
                                                onChange={(e) => updateField('twitter.card', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">title</span>

                                            {/* <TextInput value={metadata.twitter.title} onChange={(value) => updateField('twitter.title', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.title}
                                                onChange={(e) => updateField('twitter.title', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">description</span>

                                            {/* <TextInput value={metadata.twitter.description} onChange={(value) => updateField('twitter.description', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.description}
                                                onChange={(e) => updateField('twitter.description', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">creator</span>

                                            {/* <TextInput value={metadata.twitter.creator} onChange={(value) => updateField('twitter.creator', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.creator}
                                                onChange={(e) => updateField('twitter.creator', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">image</span>

                                            {/* <TextInput value={metadata.twitter.image} onChange={(value) => updateField('twitter.image', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.image}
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
                                                value={metadata.verification.google}
                                                onChange={(e) => updateField('verification.google', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">yandex</span>

                                            {/* <TextInput value={metadata.verification.yandex} onChange={(value) => updateField('verification.yandex', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.verification.yandex}
                                                onChange={(e) => updateField('verification.yandex', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">yahoo</span>

                                            {/* <TextInput value={metadata.verification.yahoo} onChange={(value) => updateField('verification.yahoo', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.verification.yahoo}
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
                                                value={metadata.alternates.canonical}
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
                                                        value={metadata.alternates.languages.enUS}
                                                        onChange={(e) => updateField('alternates.languages.enUS', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">{`'es-ES'`}</span>

                                                    {/* <TextInput value={metadata.alternates.languages.esES} onChange={(value) => updateField('alternates.languages.esES', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata.alternates.languages.esES}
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
                                                value={metadata.icons.icon}
                                                onChange={(e) => updateField('icons.icon', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">shortcut</span>

                                            {/* <TextInput value={metadata.icons.shortcut} onChange={(value) => updateField('icons.shortcut', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.icons.shortcut}
                                                onChange={(e) => updateField('icons.shortcut', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">apple</span>

                                            {/* <TextInput value={metadata.icons.apple} onChange={(value) => updateField('icons.apple', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.icons.apple}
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
                                        value={metadata.manifest}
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
                                            <BooleanInput value={metadata.appleWebApp.capable} onChange={(value) => updateField('appleWebApp.capable', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">title</span>

                                            {/* <TextInput value={metadata.appleWebApp.title} onChange={(value) => updateField('appleWebApp.title', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.appleWebApp.title}
                                                onChange={(e) => updateField('appleWebApp.title', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">statusBarStyle</span>

                                            {/* <TextInput value={metadata.appleWebApp.statusBarStyle} onChange={(value) => updateField('appleWebApp.statusBarStyle', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.appleWebApp.statusBarStyle}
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
                                            <BooleanInput value={metadata.robots.index} onChange={(value) => updateField('robots.index', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">follow</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.robots.follow} onChange={(value) => updateField('robots.follow', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">nocache</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.robots.nocache} onChange={(value) => updateField('robots.nocache', value)} />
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
                                            <BooleanInput value={metadata.formatDetection.email} onChange={(value) => updateField('formatDetection.email', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">address</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.formatDetection.address} onChange={(value) => updateField('formatDetection.address', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">telephone</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.formatDetection.telephone} onChange={(value) => updateField('formatDetection.telephone', value)} />
                                        </div>
                                    </div>
                                    <span className="">{`}`}</span>
                                </div>

                            </div>
                            <div className="">{`}`}</div>
                        </div>
                    </div>
                </div>


                <div className="flex justify-end !mt-3">
                    <button className="common_btn2" onClick={() => loading ? "" : submitHandlre()}>
                        {loading ? "Submitting..." : "Submit"}
                    </button>

                </div>
            </div>
        </AdminLayout>
    )
}

export default AddPages

