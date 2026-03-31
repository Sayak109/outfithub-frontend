"use client";

import { del, get, patch, post, put } from '@/lib/api';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Building, MapPin, CreditCard, Upload, Check, FileText, Plus } from 'lucide-react';
import ImageUploader from '@/components/adminComponents/ImageUploader';
import Image from 'next/image';
import ImageGallery from '@/components/CommonComponent/ImageGallery/ImageGallery';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { buildBlockedKeywordMessage, preventInvalidNumberInput, preventInvalidPriceInput, safeJsonParse } from '@/lib/common';
import CommonSelect from '@/components/CommonComponent/CommonInput/CommonSelectDropwown';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import ProductDetailsComponent from '@/components/CommonComponent/ProductDetailsComponent/ProductDetailsComponent';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import ClientLayout from '@/components/clientComponents/Layout/page';
import ValidSellerGuard from '@/components/clientComponents/ValidSellerGuard';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import defaultImage from "../../../assets/images/default_product_image.png";
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';


interface AttributeRow {
    id: string;
    selectedAttributeId: string | null;
    selectedTermIds: string[];
}

const SellerProductCreatePage = () => {
    return (
        <ClientLayout>
            <ValidSellerGuard>
                <CreateProduct />
            </ValidSellerGuard>
        </ClientLayout>

    )
}

export default SellerProductCreatePage;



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

const CreateProduct = () => {

    const router = useRouter();
    const params = useSearchParams();
    const productId = params.get('id');
    const { user } = useClientAuth();

    // multi step form state
    const [currentStep, setCurrentStep] = useState(1);
    const [isAnimating, setIsAnimating] = useState(false);

    const steps = [
        { number: 1, title: 'Upload Images', icon: Building },
        { number: 2, title: 'Enter Details', icon: MapPin },
        { number: 3, title: 'Verify Details', icon: CreditCard },
    ];



    // form state
    const [productName, setProductName] = useState('');
    const [description, setDescription] = useState('');
    const [categoryType, setCategoryType] = useState<any>("");
    const [subcategoryType, setSubCategoryType] = useState<any>('');
    const [selectedCategories, setSelectedCategories] = useState<any>([]);
    const [price, setPrice] = useState<any>('');
    const [shippingCharge, setShippingCharge] = useState('');
    const [stockQuantity, setStockQuantity] = useState<any>("");
    const [tax, setTax] = useState<any>("");
    const [productCode, setProductCode] = useState('');
    const { allBlockKeywords } = useBlockedKeywords();

    // error state
    const [productNameError, setProductNameError] = useState('');
    const [categoryTypeError, setCategoryTypeError] = useState('');
    const [subCategoryError, setSubCategoryError] = useState('');
    const [priceError, setPriceError] = useState('');
    const [productCodeError, setProductCodeError] = useState('');
    const [taxError, setTaxError] = useState('');
    const [attributeError, setAttributeError] = useState('');
    const [attributeValueError, setAttributeValueError] = useState('');
    const [descriptionErrror, setDescriptionError] = useState('');
    const [stockQuantityError, setStockQuantityError] = useState('');


    // categopry handler
    const categoryOnChangeHandler = (e: any) => {
        setCategoryType(JSON.parse(e.target.value));
        setCategoryTypeError("");
        // console.log(JSON.parse(e.target.value), "bjhfdsjkfsdjf")
        setSelectedCategories((prev: any) => [...prev, JSON.parse(e.target.value)]);
    }
    const subcategoryOnChangeHandler = (e: any) => {
        setSubCategoryType(JSON.parse(e.target.value));
        setSubCategoryError("");
        // console.log(JSON.parse(e.target.value), "bjhfdsjkfsdjf")
        // setSelectedCategories((prev: any) => [...prev, JSON.parse(e.target.value)]);
    }


    // ======================================Get product details ===============================
    const getSingleProductDetails = async () => {
        try {
            if (productId !== null && productId !== undefined) {
                const res = await get(`/seller-product/${productId}`);
                if (res?.data?.success) {
                    console.log("Single product details:", res?.data?.data);
                    const productData = res?.data?.data;
                    setProductName(productData?.name);
                    setCategoryType(productData?.categories?.[0]?.id);
                    setSubCategoryType(productData?.categories?.[1]?.id);
                    setProductCode(productData?.sku);
                    setPrice(productData?.mrp);
                    setShippingCharge(productData?.shipping);
                    setTax(productData?.tax);
                    setDescription(productData?.description);
                    setStockQuantity(productData?.stock_quantity);
                    setSelectedAttributes(productData?.attributes && productData?.attributes?.length > 0 ?
                        productData?.attributes?.map((attr: any) => ({ id: Number(attr?.id), values: attr?.terms?.map((term: any) => Number(term?.id)) })) : []);

                    // setDisplaySelectedAttributes((prev: any) => {
                    //     productData?.attributes && productData?.attributes?.length > 0 &&
                    //         return productData?.attributes?.map((attr: any) => [...prev, { id: attr?.id, name: attr?.name, values: [...attr?.terms] }])
                    // });
                    // setDisplaySelectedAttributes((prev: any) => (productData?.attributes && productData?.attributes?.length > 0 && productData?.attributes?.map((attr: any) => [...prev, { id: attr?.id, name: attr?.name, values: [...attr?.terms] }])));


                    const mainImage = productData?.images && productData?.images?.length && productData?.images?.find((image: any) => image?.main_image);
                    const galleryImages = productData?.images && productData?.images?.length && productData?.images?.filter((image: any) => !image?.main_image);
                    setAdditionalImagePreviews(galleryImages?.map((image: any) => image?.src));
                    setGalleryImages(galleryImages)
                    // setFormData(res?.data?.data?.Product);


                    setMetaDetails({
                        meta_title: productData?.meta_data?.meta_title || '',
                        meta_keyword: productData?.meta_data?.meta_keyword || '',
                        meta_description: productData?.meta_data?.meta_description || '',
                    })

                    setMetadata(productData?.meta_data !== null ? safeJsonParse(productData?.meta_data?.other_meta) : metadata);
                }
            }
        } catch (error: any) {
            console.log(error.message)
        }
    }

    useEffect(() => {
        getSingleProductDetails();
    }, [productId !== null && productId !== undefined])
    // ======================================Get product details ===============================

    // ====================================== Get all  attribute data =================================
    const [attributes, setAllAttributes] = useState<any>(null);
    const getAllAttributeData = async () => {
        const payload = {
            "page": 1,
            "rowsPerPage": 1000000000000000,
            "search": ""
        }
        try {
            const res = await get('/seller/attributes');
            if (res?.data?.success) {
                // console.log("Attribute data:", res?.data?.data)
                setAllAttributes(res?.data?.data?.Attributes);
            }
        } catch (error) {

        }
    };

    useEffect(() => {
        getAllAttributeData();
    }, []);


    const [attributeRows, setAttributeRows] = useState<AttributeRow[]>([
        { id: '1', selectedAttributeId: null, selectedTermIds: [] }
    ]);

    const getOutputFormat = () => {
        const validRows = attributeRows.filter(row =>
            row.selectedAttributeId && row.selectedTermIds.length > 0
        );

        const attribute = validRows.map(row => ({
            id: parseInt(row.selectedAttributeId!),
            values: row.selectedTermIds.map(id => parseInt(id))
        }))

        return attribute;
    };


    const [selectedAttributes, setSelectedAttributes] = useState<
        { id: number; values: number[] }[]
    >([]);
    const [displaySelectedAttributes, setDisplaySelectedAttributes] = useState<any>([])

    const getTermLabel = (attribute: any, termId: number): string => {
        return (
            attribute.attributeTerms?.find((term: any) => term.id == termId)?.name ||
            termId.toString()
        );
    };

    const handleSelectChange = (attributeId: number, value: number) => {
        setAttributeError("");
        setSelectedAttributes((prev) => {
            const existing = prev.find((attr) => attr.id === attributeId);

            if (existing) {
                if (existing.values.includes(value)) return prev; // prevent duplicate

                return prev.map((attr) =>
                    attr.id === attributeId
                        ? { ...attr, values: [...attr.values, value] }
                        : attr
                );
            } else {
                return [...prev, { id: attributeId, values: [value] }];
            }
        });

        setDisplaySelectedAttributes((prev: any) => {
            const existing = prev.find((attr: any) => attr.id == attributeId);

            if (existing) {
                if (existing.values.find((val: any) => val.id == value)) return prev; // prevent duplicate

                // Find the attribute and term for new value
                const finalAttribute = attributes?.find((attr: any) => attr.id == attributeId);
                const selectedTerm = finalAttribute?.attributeTerms?.find((term: any) => term.id == value);

                if (!finalAttribute || !selectedTerm) return prev;

                return prev.map((attr: any) =>
                    attr.id === attributeId
                        ? {
                            ...attr,
                            values: [...attr.values, { id: selectedTerm.id, name: selectedTerm.name }]
                        }
                        : attr
                );
            } else {
                const finalAttribute = attributes?.find((attr: any) => attr.id == attributeId);
                const selectedTerm = finalAttribute?.attributeTerms?.find((term: any) => term.id == value);

                if (!finalAttribute || !selectedTerm) return prev;

                return [
                    ...prev,
                    {
                        id: attributeId,
                        name: finalAttribute.name,
                        values: [
                            {
                                id: selectedTerm.id,
                                name: selectedTerm.name
                            }
                        ]
                    }
                ];
            }
        });

    };

    console.log(displaySelectedAttributes, "displaySelectedAttributes")


    const handleRemoveSelected = (attributeId: number, value: number) => {
        setSelectedAttributes((prev) =>
            prev
                .map((attr) =>
                    attr.id === attributeId
                        ? { ...attr, values: attr.values.filter((v) => v !== value) }
                        : attr
                )
                .filter((attr) => attr.values.length > 0) // remove empty entries
        );

        // Update displaySelectedAttributes
        setDisplaySelectedAttributes((prev: any) =>
            prev
                .map((attr: any) =>
                    attr.id == attributeId
                        ? {
                            ...attr,
                            values: attr.values.filter((val: any) => val.id != value)
                        }
                        : attr
                )
                .filter((attr: any) => attr.values.length > 0)
        );
    };


    // ===================================== get all category details =================================
    const [allCategories, setAllCategories] = useState<any>(null);
    const [getSubcategories, setGetSubCategories] = useState<any>(null);
    // const [selectedCategory, setSelectedCategory] = useState<any>(null);

    const flattenCategories = (categories: any[]) => {
        const result: { label: string; value: string }[] = [];
        const seenIds = new Set<string>();

        const addCategory = (category: any) => {
            if (seenIds.has(category.id)) return;

            seenIds.add(category.id);

            result.push({
                label: category.name,
                value: JSON.stringify(category)
            });

            if (Array.isArray(category.sub_categories) && category.sub_categories.length > 0) {
                category.sub_categories.forEach(addCategory);
            }
        };

        categories.forEach(addCategory);
        return result;
    };



    const getAllCategoryData = async () => {
        try {
            const res = await get('/seller/categories');
            if (res?.data?.success) {
                const categories = res?.data?.data?.Categories.map((category: any) => ({ label: category?.name, value: category?.id }));
                setAllCategories(categories);
            }
        } catch (error: any) {
            console.log(error.message)
        }
    };
    const getAllSubCategoryData = async () => {
        try {
            if (categoryType === null || categoryType === undefined || categoryType === "") return
            const res = await put(`/category/${categoryType}`);
            if (res?.data?.success) {
                const Subcategories = res?.data?.data?.SubCategories.map((category: any) => ({ label: category?.name, value: category?.id }));
                setGetSubCategories(Subcategories);
            }
        } catch (error: any) {
            // console.log(error.message)
        }
    };


    useEffect(() => {
        getAllSubCategoryData();
    }, [categoryType !== null && categoryType])

    useEffect(() => {
        getAllCategoryData();
    }, [])
    // ===================================== get all category details =================================


    const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([]);
    const [galleryImages, setGalleryImages] = useState<any>([]);
    const [galleryImageUploadImageError, setGalleryImageUploadImageError] = useState<string>('');
    const [maxImages, setMaxImages] = useState<number>(6);
    const [minImages, setMinImages] = useState<number>(2);

    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };


    const handleGetGalleryImages = (newFiles: File[], newPreviews: string[]) => {
        setGalleryImages(newFiles);
        setAdditionalImagePreviews(newPreviews);
    };

    const validateFileSize = (file: File): boolean => {
        if (file.size > 1 * 1024 * 1024) { // 5MB limit for initial upload
            setGalleryImageUploadImageError("Each image must be ≤ 1MB.");
            return false;
        }
        return true;
    };


    const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGalleryImageUploadImageError("");
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        // Filter only image files
        const imageFiles = files.filter(file => file.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            setGalleryImageUploadImageError("Please upload only image files.");
            return;
        }

        // Check total images limit
        const totalImagesAfterUpload = galleryImages.length + imageFiles.length;
        if (totalImagesAfterUpload > maxImages) {
            setGalleryImageUploadImageError(`Maximum ${maxImages} product images are allowed.`);
            return;
        }

        // Process first image (for simplicity, processing one at a time)
        const firstFile = imageFiles[0];

        if (!validateFileSize(firstFile)) {
            return;
        }

        // Create preview URL and open cropper
        const reader = new FileReader();
        reader.onload = (event) => {
            const imageUrl = event.target?.result as string;
            setCurrentImageToCrop(imageUrl);
            setPendingFile(firstFile);
            setIsCropperOpen(true);
        };
        reader.readAsDataURL(firstFile);

        // Clear the input
        e.target.value = '';
    };


    const handleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile) return;

        const croppedFile = new File([croppedImageBlob], pendingFile.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });

        const newGalleryImages = [...galleryImages, croppedFile];

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            const newPreviews = [...additionalImagePreviews, previewUrl];

            setGalleryImages(newGalleryImages);
            setAdditionalImagePreviews(newPreviews);

            // Sync with parent
            handleGetGalleryImages?.(newGalleryImages, newPreviews);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };


    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const handleDeleteClose = () => setIsDeleteOpen(false);
    const [deleteImageId, setDeleteImageId] = useState<any>(null);
    const [isImageId, setIsImageId] = useState<any>(false);


    const deleteImagehandler = (index: number) => {
        const DeleteImages = galleryImages.find((_: any, i: any) => i === index);
        setIsDeleteOpen(true);
        if (DeleteImages?.id) {
            setDeleteImageId(DeleteImages?.id);
            setIsImageId(true);
        } else {
            setDeleteImageId(index);
            setIsImageId(false);
        }
    };

    const removeImage = async () => {
        if (deleteImageId && deleteImageId !== null && isImageId) {
            try {
                const res = await del(`/seller-product/image/${deleteImageId}`);
                if (res?.data?.success) {
                    _SUCCESS("Image removed successfully");
                    getSingleProductDetails();
                    setIsDeleteOpen(false);
                }
            } catch (error) {
                console.log(error);
            }
        } else {
            const updatedImages = galleryImages.filter((_: any, i: any) => i != deleteImageId);
            const updatedPreviews = additionalImagePreviews.filter((_, i) => i != deleteImageId);
            setGalleryImages(updatedImages);
            setAdditionalImagePreviews(updatedPreviews);
            setGalleryImageUploadImageError('');
            handleGetGalleryImages?.(updatedImages, updatedPreviews);
            // _SUCCESS("Image removed successfully");
            setIsDeleteOpen(false);
        }
    };





    const usedCodes = useRef<Set<string>>(new Set());

    const generateProductCode = () => {
        setProductCodeError("");
        const length = 8; // 8-digit numeric code
        let code = '';

        do {
            const array = new Uint8Array(length);
            window.crypto.getRandomValues(array);
            code = Array.from(array, byte => (byte % 10).toString()).join('');
        } while (usedCodes.current.has(code));

        usedCodes.current.add(code);
        setProductCode(code);
    };




    const validateStep = (step: number) => {
        const newErrors: Partial<FormData> = {};


        if (step === 1) {
            if (galleryImages?.length === 0) {
                setGalleryImageUploadImageError("Upload minimum two gallery image");
                setTimeout(() => {
                    setGalleryImageUploadImageError("");
                }, 3000)
                return false;
            }
            if (galleryImages?.length === 1) {
                setGalleryImageUploadImageError("Upload minimum two gallery image");
                setTimeout(() => {
                    setGalleryImageUploadImageError("");
                }, 3000)
                return false;
            }
        } else if (step === 2) {
            if (!productName || productName === "") {
                setProductNameError("Product name is required");
                return false;
            }
            if (!categoryType || categoryType === "") {
                setCategoryTypeError("Please select a category");
                return false;
            }

            if (!productCode || productCode === "") {
                setProductCodeError("Product code is required");
                return false;
            }
            if (!price || price === "") {
                setPriceError("Please Enter price");
                return false;
            }

            const numericPrice = Number(price);
            if (isNaN(numericPrice) || numericPrice === 0) {
                setPriceError('Price cannot be ₹0');
                return false;
            }

            if (!tax || tax === "") {
                setTaxError("Please enter tax");
                return false;
            }

            const numericTax = Number(tax);
            if (isNaN(numericTax) || numericTax === 0) {
                setTaxError("Tax must be a number greater than 0%");
                return false;
            }


            if (!selectedAttributes || selectedAttributes.length === 0) {
                setAttributeError("Please select at least one attribute");
                return false;
            }

            if (!description || description === "") {
                setDescriptionError("Please provide product description");
                return false;
            }
            if (!stockQuantity || stockQuantity === "") {
                setStockQuantityError("Enter stock quantity");
                return false;
            }
            if (stockQuantity === 0) {
                setStockQuantityError("Stock quantity cannot be 0");
                return false;
            }

        } else if (step === 3) {

        }


        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }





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
            value={value.toString()}
            onChange={(e) => onChange(e.target.value === 'true')}
            className=" border-none outline-none text-purple-400 font-mono"
        >
            <option value="true">true</option>
            <option value="false">false</option>
        </select>
    );










    const handleSubmit = async () => {
        const productPayload = {
            "seller_id": Number(user?.id),
            "name": productName,
            "desc": description,
            "sku": productCode,
            "mrp": Number(price),
            "shipping": Number(shippingCharge),
            "tax": Number(tax),
            // "stock_quantity": 14,
            "out_of_stock": false,
            "new_collection": true,
            "category_ids": [categoryType, subcategoryType].filter(Boolean),
            "attribute": selectedAttributes,
            stock_quantity: Number(stockQuantity),
            meta_title: metaDetails?.meta_title,
            meta_keyword: metaDetails?.meta_keyword,
            meta_description: metaDetails?.meta_description,
            other_meta: JSON.stringify(metadata)
        }

        console.log(productPayload, "productPayload edit")
        // return
        if (validateStep(2)) {
            // return;
            try {
                if (productId !== null) {
                    // console.log(productPayload, galleryImages, coverImage, "productPayload edit")
                    // return;
                    const res = await patch(`/seller-product/${productId}`, productPayload);
                    if (res?.data?.success) {
                        const imageFormData = new FormData();
                        galleryImages.forEach((image: any) => {
                            imageFormData.append('images', image);
                        })
                        if (galleryImages?.length > 0) {
                            imageFormData.append('cover_image', galleryImages?.[0]);
                        }

                        const imgUploadRes = await patch(`/seller-product/image/${productId}`, imageFormData);
                        if (imgUploadRes?.data?.success) {
                            router?.push('/seller/catalogue');
                        }
                    }
                } else {
                    console.log(productPayload, "productPayload create")
                    // return
                    const res = await post(`/seller-product`, productPayload);
                    if (res?.data?.success) {
                        const imageFormData = new FormData();
                        galleryImages.forEach((image: any) => {
                            imageFormData.append('images', image);
                        })
                        if (galleryImages?.length > 0) {
                            imageFormData.append('cover_image', galleryImages?.[0]);
                        }

                        const imgUploadRes = await patch(`/seller-product/image/${res?.data?.data?.id}`, imageFormData);
                        if (imgUploadRes?.data?.success) {
                            router?.push('/seller/catalogue');
                        }
                    }
                }
            } catch (error: any) {
                _ERROR(error?.response?.data?.message || error.message || 'Something went wrong');
            }
        }
    };

    const [errors, setErrors] = useState<Partial<FormData>>({});



    const nextStep = () => {
        console.log(currentStep, "currentstep")
        if (validateStep(currentStep)) {
            setIsAnimating(true);
            setTimeout(() => {
                setCurrentStep(prev => Math.min(prev + 1, 3));
                setIsAnimating(false);
            }, 300);
        }
    };

    const prevStep = () => {
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentStep(prev => Math.max(prev - 1, 1));
            setIsAnimating(false);
        }, 300);
    };


    const handleClose = () => {
        // console.log('Form closed');
        // Handle form close logic here
        router?.push('/seller/catalogue');
    };


    const renderStep1 = () => (
        <div className=''>
            {/* <ImageGallery
                cropWidth={1080}
                cropHeight={1350}
                maxImages={6}
                minImages={2}
                handleGetGalleryImages={handleGetGalleryImages}
                allGalleryImages={galleryImages}
                allGalleryPreviews={additionalImagePreviews}
                getSingleProductDetails={getSingleProductDetails}
                error={galleryImageUploadImageError !== ""}
                errorMessage={galleryImageUploadImageError}
            // handleGetImageDetails={handleGetImageDetails}
            /> */}


            <div className="" >
                {/* Upload Area */}
                <div className="flex w-full !p-3">
                    <div className={`relative w-full border-2 border-dashed common_border_color flex flex-col items-center justify-center cursor-pointer h-56 rounded-lg transition-all duration-300 ${galleryImageUploadImageError !== "" && galleryImageUploadImageError && "!border-[var(--sk-error-color)]"}`}>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleAdditionalImageChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <i className="fa-solid fa-cloud-arrow-up text-[50px] !mb-4"></i>
                        {/* <Upload className="w-16 h-16 !mb-4" /> */}
                        <div className="">
                            Upload Files (max {maxImages})
                        </div>
                        <div className=" ">
                            Minimum Upload {minImages} Images
                        </div>
                        <div className="">
                            Images will be cropped to {1080}×{1350}
                        </div>
                        {galleryImageUploadImageError && (
                            <p className=" text-[var(--sk-error-color)] mt-2 text-center ">
                                {galleryImageUploadImageError}
                            </p>
                        )}
                    </div>
                </div>
                {/* {
                    galleryImageUploadImageError !== "" && <p className='text-center text-[var(--sk-error-color)]'>{galleryImageUploadImageError}</p>
                } */}

                {/* Image Previews */}
                {additionalImagePreviews.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 !p-4">
                        {additionalImagePreviews.map((preview: any, index) => (
                            <div key={index} className="relative group">
                                <div className="aspect-[4/5] rounded-xl overflow-hidden shadow-md">
                                    {/* <img
                                                src={preview}
                                                alt={`Preview ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            /> */}
                                    <FallbackImage
                                        src={preview}
                                        alt={`Preview ${index + 1}`}
                                        className="w-full h-full object-cover"
                                        defaultSrc={defaultImage}
                                        height={1080}
                                        width={1080}
                                    />
                                </div>
                                <button
                                    // onClick={() => deleteActionHandler(preview?.id ? preview?.id : index, preview?.id ? true : false)}
                                    // onClick={() => removeImage(index)}
                                    onClick={() => deleteImagehandler(index)}
                                    className="w-[20px] h-[20px] border-[3px] common_border_color absolute top-2 right-2 flex justify-center items-center cursor-pointer bg-white  rounded-full opacity-1 group-hover:opacity-100 transition-opacity duration-200"
                                >
                                    {/* <i className="fa-solid fa-trash-can !text-white text-[70%]"></i> */}
                                    <div className='w-[10px] h-[3px] bg-black' ></div>
                                </button>
                                {/* <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                                            {cropWidth}×{cropHeight}
                                        </div> */}
                            </div>
                        ))}
                    </div>
                )}

                {/* Gallery Info */}
                {galleryImages.length > 0 && (
                    <div className="!px-4">
                        <div className="flex items-center justify-between !p-3 rounded-lg">
                            <span>
                                {galleryImages.length} of {maxImages} images uploaded
                            </span>
                            {galleryImages.length < minImages && (
                                <span className="text-orange-600 font-medium">
                                    Upload {minImages - galleryImages.length} more images
                                </span>
                            )}
                            {/* {galleryImages.length >= minImages && (
                                <span className="text-green-600 font-medium">✓ Minimum requirement met</span>
                            )} */}
                        </div>
                    </div>
                )}



            </div>


        </div>
    );

    const renderstep2 = () => (
        <>
            <div className=" form_wrap" style={{ maxWidth: "1400px", margin: "4% auto" }}>
                <div className='wraper'>
                    <CommonInput
                        label='Product Name'
                        value={productName}
                        onChange={(e: any) => {
                            setProductName(e.target.value);
                            setProductNameError("");
                        }}
                        onBlur={() => {
                            if (allBlockKeywords && Array.isArray(allBlockKeywords)) {
                                const matched = allBlockKeywords.filter((blocked: string) =>
                                    productName.toLowerCase().includes(blocked.toLowerCase())
                                );

                                if (matched.length > 0) {
                                    setProductNameError(buildBlockedKeywordMessage(matched));
                                }
                            }
                        }}
                        name='productName'
                        type='text'
                        error={productNameError !== ""}
                        errorMessage={productNameError}
                        requiredField
                    />

                    <div className='box'>
                        <CommonInput
                            label='Product Code'
                            value={productCode}
                            onChange={(e: any) => ""}
                            name='productCode'
                            type='number'
                            error={productCodeError !== ""}
                            errorMessage={productCodeError}
                            requiredField
                        // disable={productId !== null}
                        />
                        {productId === null && <button
                            type="button"
                            onClick={generateProductCode}
                            className=" absolute top-[6px] right-[6px] common_btn2 !py-[3px] !bg-[var(--sk-secondary-color)] !border-[var(--sk-secondary-color)] transition-colors font-medium focus:!text-white "
                        >
                            Generate
                        </button>}
                    </div>
                </div>

                <div className="wraper">
                    <CommonSelect
                        label="Category"
                        name="categoryType"
                        value={categoryType}
                        onChange={categoryOnChangeHandler}
                        options={allCategories && allCategories?.length > 0 && allCategories}
                        error={categoryTypeError !== ""}
                        errorMessage={categoryTypeError}
                        requiredField
                    />
                    <CommonSelect
                        label="Sub Category"
                        name="subcategoryType"
                        value={subcategoryType}
                        onChange={subcategoryOnChangeHandler}
                        options={getSubcategories && getSubcategories !== null && getSubcategories}
                        error={subCategoryError !== ""}
                        errorMessage={subCategoryError}
                    // requiredField
                    />
                </div>

                <div className="wraper">
                    <CommonInput
                        label='₹ Price'
                        value={price}
                        // onChange={(e: any) => { setPrice(e.target.value); setPriceError("") }}
                        onChange={(e: any) => {
                            const input = e.target.value;
                            if (input.length > 8) return;
                            if (/^\d*\.?\d{0,2}$/.test(input)) {
                                setPrice(input);
                                setPriceError("");
                            }
                        }}
                        name='price'
                        type='number'
                        error={priceError !== ""}
                        errorMessage={priceError}
                        onKeyDown={preventInvalidPriceInput}
                        requiredField
                    />

                    <CommonInput
                        label='₹ Shipping Charge'
                        value={shippingCharge}
                        // onChange={(e: any) => setShippingCharge(e.target.value)}
                        onChange={(e: any) => {
                            const input = e.target.value;
                            if (input.length > 5) return;
                            if (/^\d*\.?\d{0,2}$/.test(input)) {
                                setShippingCharge(input);
                            }
                        }}
                        name='shippingCharges'
                        type='number'
                        // error={}
                        errorMessage='Product Name is required'
                        onKeyDown={preventInvalidPriceInput}
                    />
                </div>

                <div className="wraper">

                    <CommonInput
                        label='Tax %'
                        value={tax}
                        onChange={(e: any) => {
                            const input = e.target.value;
                            if (input.length > 2) return;
                            setTax(e.target.value);
                            setTaxError("")
                        }}
                        name='tax'
                        type='number'
                        error={taxError !== ""}
                        errorMessage={taxError}
                        onKeyDown={preventInvalidNumberInput}
                        requiredField
                    />

                    <CommonInput
                        label='Stock Quantity'
                        value={stockQuantity}
                        onChange={(e: any) => {
                            const input = e.target.value;
                            if (input.length > 7) return;
                            setStockQuantity(e.target.value);
                            setStockQuantityError("")
                        }}
                        name='shippingCharges'
                        type='number'
                        error={stockQuantityError !== ""}
                        errorMessage={stockQuantityError}
                        onKeyDown={preventInvalidNumberInput}
                        requiredField
                    />
                </div>

                {/* <h2 className="cardhead">Attributes</h2>
                <div className="form_wrap">
                    <div className="wraper">
                        {attributes && attributes.length > 0 && attributes.map((attribute: any) => {
                            const attributeId = parseInt(attribute.id);
                            const options = attribute.attributeTerms?.map((item: any) => ({
                                label: item.name,
                                value: item.id,
                            })) || [];

                            const selectedAttr = selectedAttributes.find((attr) => attr.id === attributeId);
                            const selectedValues = selectedAttr?.values || [];

                            return (
                                <div key={attributeId} className="box !mb-[2%]">
                                    <CommonSelect
                                        label={attribute.name}
                                        name={attribute.name}
                                        options={options}
                                        value={''} // always reset after select
                                        onChange={(e: any) => {
                                            const selectedId = parseInt(e.target.value);
                                            if (!isNaN(selectedId)) {
                                                handleSelectChange(attributeId, selectedId);
                                            }
                                        }}
                                        error={attributeError !== ""}
                                        errorMessage={attributeError}
                                        requiredField
                                    />

                                    {selectedValues.length > 0 && (
                                        <div className="!mt-2 flex flex-wrap gap-2 !text-[#2B96D5] ">
                                            {selectedValues.map((termId) => (
                                                <span
                                                    key={termId}
                                                    className="inline-flex items-center text-sm !px-3 !py-1 rounded-full common_border !border-[#2B96D5]"
                                                >
                                                    {getTermLabel(attribute, termId)}
                                                    <button
                                                        onClick={() => handleRemoveSelected(attributeId, termId)}
                                                        className="!ml-2 cursor-pointer"
                                                        title="Remove"
                                                    >
                                                        ×
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div> */}

                <h2 className="cardhead">Attributes</h2>
                <div className="form_wrap">
                    <div className="wraper">
                        {/* {attributes && attributes.length > 0 && attributes.map((attribute: any) => {
                            const attributeId = parseInt(attribute.id);
                            const options =
                                attribute.attributeTerms?.map((item: any) => ({
                                    label: item.name,
                                    value: item.id,
                                })) || [];

                            const selectedAttr = selectedAttributes.find(
                                (attr) => attr.id === attributeId
                            );
                            const selectedValues = selectedAttr?.values || [];

                            return (
                                <div key={attributeId} className="box !mb-[2%]">
                                    <CommonSelect
                                        label={attribute.name}
                                        name={attribute.name}
                                        options={options}
                                        value={""}
                                        onChange={(e: any) => {
                                            const selectedId = parseInt(e.target.value);
                                            if (!isNaN(selectedId)) {
                                                handleSelectChange(attributeId, selectedId);
                                            }
                                        }}
                                        error={attributeError !== ""}
                                        errorMessage={attributeError}
                                        requiredField
                                    />

                                    {selectedValues.length > 0 && (
                                        <div className="!mt-2 flex flex-wrap gap-4">
                                            {selectedValues.map((termId) => {
                                                const term = attribute.attributeTerms.find(
                                                    (t: any) => Number(t.id) === Number(termId)
                                                );

                                                if (!term) return null;
                                                if (attributeId === 1) {
                                                    return (
                                                        <div
                                                            key={termId}
                                                            className="relative w-7 h-7 rounded-[8px] common_border flex items-center justify-center"
                                                            style={{ backgroundColor: term.name }}
                                                            title={term.name}
                                                        >
                                                            <button
                                                                onClick={() => handleRemoveSelected(attributeId, termId)}
                                                                className="absolute -top-2 -right-2 rounded-full px-1 text-xs cursor-pointer"
                                                                title="Remove"
                                                            >
                                                                <i className="fa-solid fa-xmark"></i>
                                                            </button>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <span
                                                        key={termId}
                                                        className="inline-flex items-center text-sm !px-3 !py-1 rounded-full common_border !border-[#2B96D5] !text-[#2B96D5]"
                                                    >
                                                        {term.name}
                                                        <button
                                                            onClick={() => handleRemoveSelected(attributeId, termId)}
                                                            className="!ml-2 cursor-pointer"
                                                            title="Remove"
                                                        >
                                                            <i className="fa-solid fa-xmark"></i>
                                                        </button>
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })} */}
                        {attributes && attributes.length > 0 && attributes.map((attribute: any) => {
                            console.log("attribute", attribute.name);

                            const attributeId = parseInt(attribute.id);
                            const isColorAttr = attribute.name.trim().toLowerCase() === 'color' || attribute.name.trim().toLowerCase() === 'colour';

                            // const options = attribute.attributeTerms?.map((item: any) => ({
                            //     label: item.name,
                            //     value: item.id,
                            // })) || [];
                            const options = attribute.attributeTerms?.map((item: any) => ({
                                label: item.name,
                                value: item.id,
                                colorHex: isColorAttr ? item.name : null,
                            })) || [];

                            const selectedAttr = selectedAttributes.find((attr) => attr.id === attributeId);
                            const selectedValues = selectedAttr?.values || [];

                            return (
                                <div key={attributeId} className="box !mb-[2%]">
                                    <CommonSelect
                                        label={attribute.name}
                                        name={attribute.name}
                                        options={options}
                                        value={''} // always reset after select
                                        onChange={(e: any) => {
                                            const selectedId = parseInt(e.target.value);
                                            if (!isNaN(selectedId)) {
                                                handleSelectChange(attributeId, selectedId);
                                            }
                                        }}
                                        error={attributeError !== ""}
                                        errorMessage={attributeError}
                                        requiredField
                                    />
                                    {selectedValues.length > 0 && (
                                        <div className="!mt-2 flex flex-wrap gap-2 !text-[#2B96D5]">
                                            {selectedValues.map((termId) => {
                                                const term = attribute.attributeTerms?.find((t: any) => t.id == termId);

                                                return (
                                                    <span
                                                        key={termId}
                                                        className="inline-flex items-center text-sm !px-3 !py-1 rounded-full common_border !border-[#2B96D5]"
                                                    >
                                                        {/^#([0-9A-F]{3}){1,2}$/i.test(term?.name) ? (
                                                            <span
                                                                className="w-6 h-6 rounded-md border !mr-2"
                                                                style={{ backgroundColor: term?.name }}
                                                            ></span>
                                                        ) : (
                                                            <>{term?.name || termId}</>
                                                        )}

                                                        <button
                                                            onClick={() => handleRemoveSelected(attributeId, termId)}
                                                            className="!ml-2 cursor-pointer"
                                                            title="Remove"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    )}

                                </div>
                            );
                        })}
                    </div>
                </div>


                {/* <div className="form_wrap"> */}
                <CommonTextarea
                    value={description}
                    onChange={(e) => { setDescription(e.target.value); setDescriptionError("") }}
                    onBlur={() => {
                        if (allBlockKeywords && Array.isArray(allBlockKeywords)) {
                            const matched = allBlockKeywords.filter((blocked: string) =>
                                description.toLowerCase().includes(blocked.toLowerCase())
                            );

                            if (matched.length > 0) {
                                setDescriptionError(buildBlockedKeywordMessage(matched));
                            }
                        }
                    }}
                    name="description"
                    label='Description'
                    error={descriptionErrror?.length > 0}
                    errorMessage={descriptionErrror}
                    requiredField
                // rows={0}
                />
                {/* </div> */}





                {/* =============================================== Meta Details ====================================================================== */}

                <CommonInput
                    name='metatitle'
                    label='Meta Title'
                    value={metaDetails.meta_title}
                    onChange={(e) => setMetaDetails({ ...metaDetails, meta_title: e.target.value })}
                    type="text"
                    // error={metaTitleError !== ""}
                    // errorMessage={metaTitleError}
                    // inputClass='!rounded-lg common_text_color '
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
        </>
    )


    const renderstep3 = () => {
        const data = {
            galleryImages: additionalImagePreviews?.map((img: any) => { return { url: img, alt: "" } }),
            productName,
            price,
            displaySelectedAttributes: selectedAttributes,
            description,
            categoryType,
            subcategoryType
        };
        console.log(data, "productDetailsForSeller")
        return (
            <>
                <ProductDetailsComponent galleryImages={data?.galleryImages} productName={data?.productName} price={data?.price} displaySelectedAttributes={data?.displaySelectedAttributes} description={data?.description} categoryType={data?.categoryType} subcategoryType={data?.subcategoryType} attributes={attributes} />
            </>
        )
    }





    return (
        <>
            <div className=" bg-gradient-to-br py-12 !px-4 !mt-4">
                <div className="cardbox">
                    <div className="steps_wrapper">
                        <div className="steps">
                            {steps.map((step, index) => {
                                const Icon = step.icon;
                                const isActive = currentStep === step.number;
                                const isCompleted = currentStep > step.number;

                                return (
                                    <div
                                        key={step.number}
                                        className={`step ${isCompleted ? "completed" : ""} ${isActive ? "active" : ""}`}
                                    >
                                        <div className="icon_wrap">
                                            <Icon />
                                        </div>
                                        <p className="stepname">{step.title}</p>
                                    </div>
                                );
                            })}

                            {/* Progress Bar */}
                            <div className="progress_bar">
                                <span
                                    className="progress"
                                    style={{
                                        width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
                                    }}
                                ></span>
                            </div>
                        </div>
                    </div>

                    <div className=" rounded-2xl  ">
                        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
                            <div className="">
                                {currentStep === 1 && renderStep1()}
                                {currentStep === 2 && renderstep2()}
                                {currentStep === 3 && renderstep3()}
                                {/* {currentStep === 2 && renderStep2()}
                                {currentStep === 3 && renderStep3()} */}
                            </div>

                            <div className=" !mt-5">
                                <div className={`flex ${currentStep === 1 ? 'justify-end' : 'justify-between'}`}>
                                    {currentStep > 1 && <button
                                        onClick={prevStep}
                                        disabled={currentStep === 1}
                                        className={`flex items-center px-6 py-2 rounded-lg transition-all duration-200 common_btn2_active`}
                                    >
                                        <ChevronLeft className="w-4 h-4 mr-2" />
                                        Previous
                                    </button>}

                                    {currentStep < 3 ? (
                                        <button
                                            onClick={nextStep}
                                            className="flex items-center common_btn2 transition-all duration-200"
                                        >
                                            Next
                                            <ChevronRight className="w-4 h-4 ml-2" />
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleSubmit}
                                            className="flex items-center common_btn2 transition-all duration-200"
                                        >
                                            <Check className="w-4 h-4 mr-2" />
                                            Submit
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Cropper Modal */}
            <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen}
                    imageUrl={currentImageToCrop}
                    onClose={handleCropperClose}
                    onCropComplete={handleCropComplete}
                    cropWidth={1080}
                    cropHeight={1350}
                    className='!max-h-[75vh]'
                />
            </CommonModal>


            <CommonModal open={isDeleteOpen} onClose={handleDeleteClose} title='Delete Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div>
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm mt-1">Are you sure you want to delete this image?</p>
                        </div>
                    </div>
                    <div className='flex justify-end'>
                        <button className="common_btn2" onClick={removeImage}>
                            Delete
                        </button>
                    </div>
                </div>
            </CommonModal>

        </>
    )
}
