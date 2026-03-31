"use client";

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Upload, Plus, X } from 'lucide-react';

import AuthGuard from '@/components/adminComponents/AuthGuard';
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonSelect from '@/components/CommonComponent/CommonInput/CommonSelectDropwown';
import Image from 'next/image';
import { del, get, patch, post, put } from '@/lib/api';
import RoleGuard from '@/components/adminComponents/RoleGuard';
import { useRouter, useSearchParams } from 'next/navigation';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { buildBlockedKeywordMessage, preventInvalidNumberInput, preventInvalidPriceInput, safeJsonParse } from '@/lib/common';
import CommonTextArea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';



export default function Products() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']} >
                <ProductsContent />
            </RoleGuard>
        </AuthGuard>
    );
}



interface AttributeTerm {
    id: string;
    name: string;
    slug: string;
    status: {
        id: string;
        title: string;
    };
}

interface Attribute {
    id: string;
    name: string;
    slug: string;
    status: {
        id: string;
        title: string;
    };
    attributeTerms: AttributeTerm[];
    created_at: string;
}

interface AttributeRow {
    id: string;
    selectedAttributeId: string | null;
    selectedTermIds: string[];
}

interface OutputFormat {
    attribute: {
        id: number;
        values: number[];
    }[];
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


const ProductsContent = () => {


    const router = useRouter();
    const params = useSearchParams();
    const productId = params.get('id');
    const editValue: any = params.get('edit');
    console.log(editValue, productId, "params")

    const [formData, setFormData] = useState<any>({
        seller: '',
        categoryType: '',
        subCategory: '',
        price: '',
        shippingCharge: '',
        productCode: '',
        sizes: '',
        colors: '',
        sleeveLength: '',
        performanceSpeed: '',
        description: '',
        coverImage: null,
        additionalImages: []
    });

    const [sellers, setSellers] = useState<any>("");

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
    // const [sizes, setSizes] = useState('');
    // const [colors, setColors] = useState('');
    const { allBlockKeywords } = useBlockedKeywords();


    const [sellerError, setSellerError] = useState('');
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

    const removeCategory = (idToRemove: string) => {
        setSelectedCategories((prev: any) => prev.filter((category: any) => category.id !== idToRemove));
    };


    // console.log("Selected categories:", selectedCategories)


    // ======================================Get product details ===============================
    const getSingleProductDetails = async () => {
        try {
            if (productId !== null && productId !== undefined) {
                const res = await get(`/product/${productId}`);
                if (res?.data?.success) {
                    console.log("Single product details:", res?.data?.data);
                    const productData = res?.data?.data;
                    setProductName(productData?.name);
                    setSellers(productData?.seller?.id);
                    setCategoryType(productData?.categories?.[0]?.id);
                    setSubCategoryType(productData?.categories?.[1]?.id);
                    setProductCode(productData?.sku);
                    setPrice(productData?.mrp);
                    setShippingCharge(productData?.shipping);
                    setTax(productData?.tax);
                    setDescription(productData?.description);
                    setStockQuantity(productData?.stock_quantity);
                    setSelectedAttributes(productData?.attributes && productData?.attributes?.length > 0 ? productData?.attributes?.map((attr: any) => ({ id: Number(attr?.id), values: attr?.terms?.map((term: any) => Number(term?.id)) })) : []);

                    const mainImage = productData?.images && productData?.images?.length && productData?.images?.find((image: any) => image?.main_image);
                    const galleryImages = productData?.images && productData?.images?.length && productData?.images?.filter((image: any) => !image?.main_image);
                    // console.log(mainImage, galleryImages, "main image")
                    setCoverImagePreview(mainImage?.src);
                    setCoverImage(mainImage);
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
            const res = await put('/attributes', payload);
            if (res?.data?.success) {
                // console.log("Attribute data:", res?.data?.data)
                setAllAttributes(res?.data?.data?.Attributes);
            }
        } catch (error) {

        }
    };

    useEffect(() => {
        getAllAttributeData();
    }, [])


    const [attributeRows, setAttributeRows] = useState<AttributeRow[]>([
        { id: '1', selectedAttributeId: null, selectedTermIds: [] }
    ]);
    const [termDropdownOpen, setTermDropdownOpen] = useState<string | null>(null);

    const addAttributeRow = () => {
        const newRow: AttributeRow = {
            id: Date.now().toString(),
            selectedAttributeId: null,
            selectedTermIds: []
        };
        setAttributeRows([...attributeRows, newRow]);
    };

    const removeAttributeRow = (rowId: string) => {
        if (attributeRows.length > 1) {
            setAttributeRows(attributeRows.filter(row => row.id !== rowId));
        }
    };

    const updateAttributeSelection = (rowId: string, attributeId: string) => {
        setAttributeRows(rows =>
            rows.map(row =>
                row.id === rowId
                    ? { ...row, selectedAttributeId: attributeId, selectedTermIds: [] }
                    : row
            )
        );
        setAttributeError('');
    };

    const toggleTermSelection = (rowId: string, termId: string) => {
        setAttributeRows(rows =>
            rows.map(row => {
                if (row.id === rowId) {
                    const isSelected = row.selectedTermIds.includes(termId);
                    return {
                        ...row,
                        selectedTermIds: isSelected
                            ? row.selectedTermIds.filter(id => id !== termId)
                            : [...row.selectedTermIds, termId]
                    };
                }
                return row;
            })
        );
    };


    const removeSelectedTerm = (rowId: string, termId: string) => {
        setAttributeRows(rows =>
            rows.map(row =>
                row.id === rowId
                    ? { ...row, selectedTermIds: row.selectedTermIds.filter(id => id !== termId) }
                    : row
            )
        );
    };

    const getUsedAttributeIds = () => {
        return attributeRows
            .map(row => row.selectedAttributeId)
            .filter(id => id !== null) as string[];
    };

    const getSelectedAttribute = (attributeId: string | null) => {
        return attributes !== null && attributes?.length > 0 && attributes.find((attr: any) => attr.id === attributeId);
    };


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




    const [selectedValues, setSelectedValues] = useState<Record<string, any[]>>({});
    const [selectedAttributes, setSelectedAttributes] = useState<
        { id: number; values: number[] }[]
    >([]);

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
    };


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
    };







    // ====================================== Get all  attribute data =================================



    // ====================================== get all seller data =================================
    const [allSellers, setAllSellers] = useState<any>(null);
    const getAllSellerData = async () => {
        try {
            const res = await get('/admin/sellers');
            if (res?.data?.success) {
                const sellers = res?.data?.data?.Sellers.map((seller: any) => ({ label: `${seller?.first_name} ${seller?.last_name}`, value: seller?.id }));
                // console.log("Seller data:", sellers)
                setAllSellers(sellers);
            }
        } catch (error) {

        }
    };

    useEffect(() => {
        getAllSellerData();
    }, [])
    // ====================================== get all seller data =================================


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
            const res = await put('/category', { parent: true, status_id: 1, subcat_status_id: 1 });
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



    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const [isCropperOpen2, setIsCropperOpen2] = useState(false);
    const [currentImageToCrop2, setCurrentImageToCrop2] = useState<string>('');
    const [pendingFile2, setPendingFile2] = useState<File | null>(null);

    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };
    const handleCropperClose2 = () => {
        setIsCropperOpen2(false);
        setCurrentImageToCrop2('');
        setPendingFile2(null);
    };




    const [coverImagePreview, setCoverImagePreview] = useState<string>('');
    const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([]);
    const [galleryImages, setGalleryImages] = useState<any>([]);
    const [galleryImageUploadImageError, setGalleryImageUploadImageError] = useState<any>(null);
    const [coverImage, setCoverImage] = useState<any>(null);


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

            setCoverImage(croppedFile);
            setCoverImagePreview(previewUrl);

            // Sync with parent
            // handleGetGalleryImages?.(newGalleryImages, newPreviews);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };


    const handleMultipleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile2) return;

        const croppedFile = new File([croppedImageBlob], pendingFile2.name, {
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
            // handleGetGalleryImages?.(newGalleryImages, newPreviews);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile2(null);
        setCurrentImageToCrop2('');
        setIsCropperOpen2(false);
    };








    const handleInputChange = (field: any, value: string) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };


    const [coverImageError, setCoverImageError] = useState("");
    const [CoverImageUplaodError1, setCoverImageUplaodError1] = useState("");
    const [CoverImageUplaodError2, setCoverImageUplaodError2] = useState("");
    const [CoverImageUplaodError3, setCoverImageUplaodError3] = useState("");
    const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {

        setCoverImageUplaodError1("")
        setCoverImageUplaodError2("")
        setCoverImageUplaodError3("")
        setCoverImageError("");
        const file = e.target.files?.[0];

        if (!file) return;

        // Reset the input so the same file can be uploaded again later
        e.target.value = "";

        // 1. Check if it's an image
        if (!file.type.startsWith("image/")) {
            setCoverImageUplaodError1("Only image files are allowed.");
            setCoverImageUplaodError2("")
            setCoverImageUplaodError3("")
            return;
        }

        // 2. Check file size (max 5MB)
        const maxSizeInBytes = 1 * 1024 * 1024; // 5MB
        if (file.size > maxSizeInBytes) {
            setCoverImageUplaodError2("Image size must be less than 1MB.");
            setCoverImageUplaodError1("")
            setCoverImageUplaodError3("")
            return;
        }

        // 3. Check image dimensions
        const reader = new FileReader();
        const img = new window.Image(); // This is the built-in HTML Image object
        // reader.onload = (event: ProgressEvent<FileReader>) => {
        //     img.onload = () => {
        //         const aspectRatio = img.width / img.height;

        //         if (Math.abs(aspectRatio - (4 / 5)) > 0.01) {
        //             // Not in 4:5 ratio
        //             setCoverImageUplaodError3("Image must have a 4:5 aspect ratio.");
        //             setCoverImageUplaodError1("");
        //             setCoverImageUplaodError2("");
        //             return;
        //         }

        //         setCoverImagePreview(event.target?.result as string);
        //         setCoverImage(file);
        //     };
        //     img.src = event.target?.result as string;
        // };
        const firstFile = file;
        reader.onload = (event) => {
            const imageUrl = event.target?.result as string;
            setCurrentImageToCrop(imageUrl);
            setPendingFile(firstFile);
            setIsCropperOpen(true);
        };
        reader.readAsDataURL(firstFile);


        // reader.readAsDataURL(file);
    };


    const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGalleryImageUploadImageError("");
        const files = Array.from(e.target.files || []);
        console.log(files, "files");

        if (!files.length) return;

        // Reset the input so the same file can be uploaded again later
        e.target.value = "";

        const validImages: File[] = [];
        let invalidMessage = "";

        // Filter only image files
        const imageFiles = files.filter(file => file.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            setGalleryImageUploadImageError("Please upload only image files.");
            // setTimeout(() => setGalleryImageUploadImageError(""), 10000);
            return;
        }

        const validateImage = (file: File): Promise<File | null> => {
            return new Promise((resolve) => {
                if (file.size > 1 * 1024 * 1024) {
                    invalidMessage = "Each image must be ≤ 1MB.";
                    return resolve(null);
                }

                const img = new window.Image();
                const reader = new FileReader();

                // reader.onload = (event) => {
                //     img.onload = () => {
                //         if (img.width < 1080 || img.height < 1350) {
                //             resolve(file);
                //         } else {
                //             invalidMessage = "Each image dimensions must be in 1080x1350 pixels.";
                //             resolve(null);

                //         }
                //     };
                //     img.onerror = () => resolve(null);
                //     img.src = event.target?.result as string;
                // };

                const firstFile = file;
                reader.onload = (event) => {
                    const imageUrl = event.target?.result as string;
                    setCurrentImageToCrop2(imageUrl);
                    setPendingFile2(firstFile);
                    setIsCropperOpen2(true);
                };
                reader.readAsDataURL(firstFile);

                // reader.readAsDataURL(file);
            });
        };

        Promise.all(imageFiles.map(validateImage)).then((validated) => {
            const filteredValidImages = validated.filter((img): img is File => img !== null);

            const totalImagesAfterUpload = (galleryImages?.length || 0) + filteredValidImages.length;
            if (totalImagesAfterUpload > 5) {
                setGalleryImageUploadImageError("Maximum 5 product images are allowed.");
                // setTimeout(() => setGalleryImageUploadImageError(""), 10000);
                return;
            }

            if (filteredValidImages.length === 0) {
                setGalleryImageUploadImageError(invalidMessage || "Invalid image(s) uploaded.");
                // setTimeout(() => setGalleryImageUploadImageError(""), 10000);
                return;
            }

            // Update form data
            setFormData((prev: any) => ({
                ...prev,
                additionalImages: [...prev.additionalImages, ...filteredValidImages]
            }));

            setGalleryImages((prev: any) => [...prev, ...filteredValidImages]);

            // Image previews
            filteredValidImages.forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    setAdditionalImagePreviews(prev => [...prev, e.target?.result as string]);
                };
                reader.readAsDataURL(file);
            });
        });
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




    const removeAdditionalImage = async (index: number) => {
        const newImages = galleryImages.filter((_: any, i: any) => i !== index);
        const DeleteImages = galleryImages.find((_: any, i: any) => i === index);
        const newPreviews = additionalImagePreviews.filter((_, i) => i !== index);
        setGalleryImages(newImages);
        setAdditionalImagePreviews(newPreviews);

        if (DeleteImages?.id) {
            try {
                const res = await del(`/product/image/${DeleteImages?.id}`);
                // if (res?.data?.success) {
                //     _SUCCESS("Gallery image deleted successfully");
                // }
            } catch (error) {
                console.log(error);
            }
        }
    };

    const showError = (setter: (msg: string) => void, message: string) => {
        setter(message);
        setTimeout(() => setter(""), 10000);
    };

    const validation = () => {
        const outputFormat = getOutputFormat();

        const isAllEmpty =
            (!sellers || sellers === "") &&
            (!productName || productName === "") &&
            (!categoryType || categoryType === "") &&
            // (!subcategoryType || subcategoryType === "") &&
            (!price || price === "") &&
            (!productCode || productCode === "") &&
            (!tax || tax === "") &&
            (!selectedAttributes || selectedAttributes.length === 0) &&
            (!description || description === "") &&
            (!coverImage || coverImage === null) &&
            (galleryImages?.length === 0) &&
            (!stockQuantity || stockQuantity === "")

        if (isAllEmpty) {
            setSellerError("Select a seller");
            setProductNameError("Product name is required");
            setCategoryTypeError("Please select a category");
            // setSubCategoryError("Please select a subcategory");
            setPriceError("Please enter price");
            setProductCodeError("Product code is required");
            setTaxError("Please enter tax");
            setAttributeError("Please select at least one attribute");
            setDescriptionError("Please provide product description");
            setCoverImageError("Upload a cover image");
            setGalleryImageUploadImageError("Upload minimum one gallery image");
            setStockQuantityError("Please enter stock quantity");
            return false;
        }

        if (!sellers || sellers === "") {
            setSellerError("Select a seller");
            return false;
        }

        if (!productName || productName === "") {
            setProductNameError("Product name is required");
            return false;
        }

        if (!categoryType || categoryType === "") {
            setCategoryTypeError("Please select a category");
            return false;
        }

        // if (!subcategoryType || subcategoryType === "") {
        //     setSubCategoryError("Please select a sub category");
        //     return false;
        // }


        if (!productCode || productCode === "") {
            setProductCodeError("Product code is required");
            return false;
        }
        if (!price || price === "") {
            setPriceError("Please Enter price");
            return false;
        }
        if (price === 0) {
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

        if (!coverImage || coverImage === null) {
            setCoverImageError("Upload a cover image");
            return false;
        }
        if (galleryImages?.length === 0) {
            setGalleryImageUploadImageError("Upload a gallery image");
            return false;
        }

        return true;
    };

    const handleSubmit = async () => {
        const productPayload = {
            "seller_id": Number(sellers),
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


        console.log(productPayload, coverImage, galleryImages, "productPayload")


        // return
        if (!validation()) {
            // return;
        } else {
            if (
                sellerError === "" &&
                productNameError === "" &&
                categoryTypeError === "" &&
                subCategoryError === "" &&
                priceError === "" &&
                productCodeError === "" &&
                taxError === "" &&
                attributeError === "" &&
                descriptionErrror === "" &&
                CoverImageUplaodError1 === "" &&
                CoverImageUplaodError2 === "" &&
                CoverImageUplaodError3 === "" &&
                coverImageError === ""
            ) {
                try {
                    if (productId !== null && editValue === "true") {
                        console.log(productPayload, galleryImages, coverImage, "productPayload edit")
                        // return;
                        const res = await patch(`/product/${productId}`, productPayload);
                        if (res?.data?.success) {
                            const imageFormData = new FormData();
                            galleryImages.forEach((image: any) => {
                                imageFormData.append('images', image);
                            })
                            if (coverImage) {
                                imageFormData.append('cover_image', coverImage);
                            }

                            const imgUploadRes = await patch(`/product/image/${productId}`, imageFormData);
                            if (imgUploadRes?.data?.success) {
                                router?.push('/admin/products');
                            }
                        }
                    } else {
                        console.log(productPayload, "productPayload create")
                        // return
                        const res = await post(`/product`, productPayload);
                        if (res?.data?.success) {
                            const imageFormData = new FormData();
                            galleryImages.forEach((image: any) => {
                                imageFormData.append('images', image);
                            })
                            if (coverImage) {
                                imageFormData.append('cover_image', coverImage);
                            }

                            const imgUploadRes = await patch(`/product/image/${res?.data?.data?.id}`, imageFormData);
                            if (imgUploadRes?.data?.success) {
                                router?.push('/admin/products');
                            }
                        }
                    }
                } catch (error: any) {
                    _ERROR(error?.response?.data?.message || error.message || 'Something went wrong');
                }
            }
        };
    };

    const handleClose = () => {
        // console.log('Form closed');
        // Handle form close logic here
        router?.push('/admin/products');
    };



    return (
        <>
            <AdminLayout>
                <div className=" ">
                    <h2 className='heading !mb-4'>{productId !== null && editValue !== "true" ? productName : `${`${editValue === null && productId === null ? "Create" : "Edit"} Product`}`}</h2>

                    <div className=" mx-auto !p-6 cardbox !rounded-[0px] shadow-lg">
                        <div className="grid grid-cols-1 lg:grid-cols-3 !gap-8">
                            <div className="lg:col-span-2 !space-y-6">
                                <div className=" form_wrap">
                                    <div className='wraper'>
                                        <CommonSelect
                                            label="Seller"
                                            name="seller"
                                            value={sellers}
                                            onChange={(e: any) => { setSellers(e.target.value); setSellerError("") }}
                                            options={allSellers && allSellers?.length > 0 && allSellers}
                                            error={sellerError !== ""}
                                            errorMessage={sellerError}
                                            requiredField
                                        />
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
                                            requiredField
                                        />
                                    </div>

                                    <div className="wraper">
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
                                            // disable={true}
                                            // disable={productId !== null && editValue !== null}
                                            />
                                            {productId === null && editValue === null && <button
                                                type="button"
                                                onClick={generateProductCode}
                                                className=" absolute top-[8px] right-[8px] !py-1 !px-[10px] !text-[12px] common_btn2 transition-colors font-medium !bg-[#2B96D5] !border-[#2B96D5] hover:!text-[#2B96D5] hover:!bg-[white] "
                                            >
                                                Generate
                                            </button>}
                                        </div>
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
                                    </div>

                                    <div className="wraper">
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
                                    </div>

                                    <div className="wraper">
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
                                </div>


                                {/* Add Attributes section */}

                                <h2 className="cardhead">Attributes</h2>
                                <div className="form_wrap">
                                    <div className="wraper">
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

                                                    {/* Show selected term labels here */}
                                                    {/* {selectedValues.length > 0 && (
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
                                                    )} */}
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

                                {/* Add Attributes section */}

                                {/* Attributes Section */}
                                <div className="space-y-4">
                                    <div>
                                        <CommonTextArea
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
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Images */}
                            <div className="space-y-6">
                                {/* Cover Image */}
                                <div>
                                    <label className="block text-sm font-medium !mb-2">Cover Image</label>
                                    <div className="relative group">
                                        <label htmlFor='coverUpload' className='absolute right-0 top-[-28px] flex items-center gap-1'>
                                            <span className='border !p-1 !py-[2.5px] rounded-sm flex items-center justify-center'>
                                                <i className="fa-solid fa-plus text-sm"></i>
                                            </span>
                                            <label className="block text-sm font-medium">Choose File</label>
                                        </label>
                                        <div className={`w-full h-64  rounded-lg overflow-hidden transition-colors  !border-dashed ${CoverImageUplaodError2?.length > 0 || CoverImageUplaodError3?.length > 0 || CoverImageUplaodError1?.length > 0 || coverImageError?.length > 0 ? "!border !border-red-800" : "common_border"}`}>
                                            {/* Image preview */}
                                            {coverImagePreview && (
                                                <Image
                                                    src={coverImagePreview}
                                                    alt="Cover preview"
                                                    className="w-full h-full object-cover rounded-md"
                                                    height={1350}
                                                    width={1080}

                                                />
                                            )}

                                            {/* Upload overlay: visible on hover */}
                                            <div
                                                className={`absolute inset-0  flex flex-col items-center justify-center transition-opacity ${coverImagePreview ? 'opacity-0 group-hover:opacity-100 group-hover:bg-white/30 group-hover:backdrop-blur-sm rounded-md z-[5]' : ''
                                                    }`}
                                            >
                                                {/* <Upload className="h-8 w-8 text-[#2B96D5]" /> */}
                                                {!coverImagePreview ?
                                                    <>
                                                        <i className="fa-solid fa-cloud-arrow-up text-[#2B96D5] !text-[25px]"></i>
                                                        <span className="text-[12px] text-[#2B96D5]">Choose File</span>
                                                        <span className={`text-[12px]  text-[#2B96D5] ${CoverImageUplaodError2?.length > 0 && "shaky-effect !text-red-800"}  `}>{`Size: 1 MB`}</span>
                                                        <span className={`text-[12px]  text-[#2B96D5] ${CoverImageUplaodError3?.length > 0 && "shaky-effect !text-red-800"}  `}>{`Ratio: 4:5`}</span>
                                                        <span className={`text-[12px]  text-[#2B96D5] ${CoverImageUplaodError1?.length > 0 && "shaky-effect !text-red-800"}`}>{`Only image files are allowed (.jpg, .jpeg, .png)`}</span>
                                                    </>
                                                    :
                                                    <CustomTooltip content='Remove'>
                                                        <button className='cursor-pointer border !px-2 !py-2 rounded-full flex items-center justify-center border-[var(--sk-error-color)]' onClick={() => {
                                                            setCoverImagePreview("");
                                                            setCoverImage(null);
                                                            setCoverImageError("");
                                                            setCoverImageUplaodError1("");
                                                            setCoverImageUplaodError2("");
                                                            setCoverImageUplaodError3("");
                                                        }}>
                                                            <i className="fa-solid fa-trash text-[var(--sk-error-color)]"></i>
                                                            {/* <span>{`Remove Image`}</span> */}
                                                        </button>
                                                    </CustomTooltip>
                                                }
                                            </div>
                                        </div>
                                        {
                                            coverImageError?.length > 0 && <span><span className="error_message">{coverImageError}</span></span>
                                        }

                                        {CoverImageUplaodError2?.length > 0 && <span className={`text-[12px] shaky-effect !text-red-800  `}>{`image must be ≤ 1MB.`}</span>}
                                        {CoverImageUplaodError3?.length > 0 && <span className={`text-[12px] shaky-effect !text-red-800  `}>{`Image must have a 4:5 aspect ratio.`}</span>}
                                        {CoverImageUplaodError1?.length > 0 && <span className={`text-[12px] shaky-effect !text-red-800`}>{`Only image files are allowed (.jpg, .jpeg, .png)`}</span>}

                                        {/* Invisible file input */}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleCoverImageChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            id="coverUpload"
                                        />
                                    </div>

                                    {/* <p className="text-xs text-gray-500 mt-1">Choose File</p> */}
                                </div>

                                {/* Additional Images */}
                                <div>
                                    <label className="block text-sm font-medium !my-2">{`Upload Images (Max 6)`}</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        <div className="relative">
                                            <div className={`aspect-square rounded-lg transition-colors flex items-center justify-center cursor-pointer !border-dashed ${galleryImageUploadImageError?.length > 0 ? "!border !border-red-800" : "common_border"}`}>
                                                <Plus className="h-6 w-6 text-[#2B96D5]" />
                                            </div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={handleAdditionalImageChange}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                        </div>
                                        {additionalImagePreviews.map((preview, index) => (
                                            <div key={index} className="relative group common_border rounded-lg cursor-pointer">
                                                <div className="aspect-square rounded-lg overflow-hidden">
                                                    <Image
                                                        src={preview}
                                                        alt={`Additional ${index + 1}`}
                                                        className="w-full h-full object-cover"
                                                        height={500}
                                                        width={500}
                                                    />
                                                </div>
                                                {((productId === null && editValue === null) || (productId !== null && editValue === "true")) && <button onClick={() => removeAdditionalImage(index)}
                                                    className="absolute top-[1px] right-[1px] bg-[var(--sk-primary-color)] common_text_color rounded-full !p-[1px]  transition-opacity cursor-pointer common_bg_color"
                                                >
                                                    <X className="!h-[11px] !w-[11px]" />
                                                </button>}
                                            </div>
                                        ))}
                                    </div>
                                    {galleryImageUploadImageError?.length > 0 && <p className="text-xs text-red-800 !mt-1 text-center">{galleryImageUploadImageError}</p>}
                                </div>
                            </div>
                        </div>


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


                        {/* Action Buttons */}
                        {((productId === null && editValue === null) || (productId !== null && editValue === "true")) && <div className="flex justify-end !space-x-4 !mt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className=" common_btn2_active"
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="common_btn2"
                            >
                                Submit
                            </button>
                        </div>}
                    </div>
                </div>
            </AdminLayout >


            <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen}
                    imageUrl={currentImageToCrop}
                    onClose={handleCropperClose}
                    onCropComplete={handleCropComplete}
                    cropWidth={1080}
                    cropHeight={1350}
                    className='max-h-[75vh]'
                />
            </CommonModal>

            <CommonModal open={isCropperOpen2} onClose={handleCropperClose2} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen2}
                    imageUrl={currentImageToCrop2}
                    onClose={handleCropperClose2}
                    onCropComplete={handleMultipleCropComplete}
                    cropWidth={1080}
                    cropHeight={1350}
                    className='max-h-[75vh]'
                />
            </CommonModal>
        </>
    )
}
