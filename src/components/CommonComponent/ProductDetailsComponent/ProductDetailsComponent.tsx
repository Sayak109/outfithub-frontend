import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, FreeMode } from 'swiper/modules';
import {
    Star,
    Heart,
    Share2,
    ShoppingCart,
    Plus,
    Minus,
    Truck,
    Shield,
    RotateCcw,
    ChevronRight
} from 'lucide-react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import Image from 'next/image';
import defaultImage from '../../../assets/images/default_product_image.png';
import { FallbackImage } from '../CommonImageErrorHandler/ImageErrorhandler';

interface ProductAttribute {
    id: number;
    name: string;
    values: Array<{
        id: string;
        name: string;
    }>;
}



const ProductDetailsComponent = ({ galleryImages, productName, price, displaySelectedAttributes, description, attributes }: any) => {
    console.log(galleryImages, 'galleryImagessffsdf')
    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [quantity, setQuantity] = useState(1);
    const [selectedAttributes, setSelectedAttributes] = useState<{ [key: number]: string }>({});
    const [activeTab, setActiveTab] = useState('description');
    const [isWishlisted, setIsWishlisted] = useState(false);

    // Sample product data based on the provided structure
    const productData = {
        galleryImages: galleryImages,
        productName: productName,
        price: price,
        displaySelectedAttributes: displaySelectedAttributes,
        description: description,
        categoryType: 46,
        subcategoryType: "Athletic Footwear"
    };
    console.log(displaySelectedAttributes, "displaySelectedAttributessfsdf")
    // console.log(attributes, "displaySelectedAttributessfsdf")
    const handleAttributeSelect = (attributeId: number, valueId: string) => {
        setSelectedAttributes(prev => ({
            ...prev,
            [attributeId]: valueId
        }));
    };

    const handleQuantityChange = (change: number) => {
        setQuantity(prev => Math.max(1, prev + change));
    };

    const formatPrice = (price: string) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(parseInt(price));
    };

    const getColorClass = (colorName: string) => {
        const colorMap: { [key: string]: string } = {
            'Black': 'bg-black',
            'White': 'bg-white border-2 border-gray-300',
            'Blue': 'bg-blue-500',
            'Red': 'bg-red-500',
            'Violet': 'bg-purple-500',
            'Gray': 'bg-gray-400'
        };
        return colorMap[colorName] || 'bg-gray-300';
    };

    return (
        <>
            <div className="productdetails_wrap">
                <div className="productslider_box">
                    <div className="mainswiper_box">
                        <Swiper
                            modules={[Navigation, Pagination, Thumbs]}
                            spaceBetween={10}
                            navigation={true}
                            pagination={{ clickable: true }}
                            thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                            className="main-swiper aspect-square"
                        >
                            {productData.galleryImages.map((image: any, index: any) => (
                                <SwiperSlide key={index}>
                                    {/* <Image
                                            src={image.url}
                                            alt={image.alt}
                                            className="w-full h-full object-cover"
                                            height={1350}
                                            width={1080}
                                        /> */}
                                    <FallbackImage src={image.url} alt={image.alt} defaultSrc={defaultImage} width={800} height={800} />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                    <div className="thumbswiper_box">
                        <Swiper
                            onSwiper={setThumbsSwiper}
                            modules={[FreeMode, Navigation, Thumbs]}
                            spaceBetween={12}
                            slidesPerView={4}
                            freeMode={true}
                            watchSlidesProgress={true}
                            className="thumb-swiper"
                        >
                            {productData.galleryImages.map((image: any, index: any) => (
                                <SwiperSlide key={index}>
                                    <div className="aspect-square  rounded-xl overflow-hidden cursor-pointer common_border transition-colors">
                                        {/* <Image
                                                src={image.url}
                                                alt={image.alt}
                                                className="w-full h-full object-cover"
                                                height={800}
                                                width={800}
                                            /> */}
                                        <FallbackImage src={image.url} alt={image.alt} defaultSrc={defaultImage} className='!h-[100%] !w-[100%]' width={800} height={800} />
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                </div>

                <div className="productdetails_content !space-y-3">
                    <div>
                        <h2 className="!mb-2 heading !font-medium">
                            {productData.productName}
                        </h2>
                        <div className="cardhead ">
                            <span className="">
                                {`${formatPrice(productData.price)}`}
                            </span>
                        </div>
                    </div>
                    {/* <div className="!space-y-3 w-full">
                        {productData?.displaySelectedAttributes && productData?.displaySelectedAttributes?.length > 0 && productData?.displaySelectedAttributes.map((attribute: any) => (
                            <div key={attribute.id} className=''>
                                <span className=" heading !font-medium !text-[18px]" style={{ marginBottom: "10px" }}>
                                    {attribute.name}
                                </span>
                                <div className="flex flex-wrap gap-3">
                                    {attribute.values.map((value: any) => {
                                        const isSelected = selectedAttributes[attribute.id] === value.id;

                                        if (attribute?.name?.toLowerCase().includes('color')) {
                                            return (
                                                <button
                                                    key={value.id}
                                                    onClick={() => handleAttributeSelect(attribute?.id, value.id)}
                                                    className={`w-12 h-12 rounded-full common_border ${getColorClass(value.name)} transition-all duration-200 hover:scale-110`}
                                                    title={value.name}
                                                />
                                            );
                                        }

                                        return (
                                            <button
                                                key={value.id}
                                                onClick={() => handleAttributeSelect(attribute.id, value.id)}
                                                className={`!px-4 !py-1 rounded-md  transition-all duration-200 common_border text-[15px]`}
                                            >
                                                {value.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div> */}

                    <div className="!space-y-3 w-full">
                        {productData?.displaySelectedAttributes &&
                            productData.displaySelectedAttributes.length > 0 &&
                            productData.displaySelectedAttributes.map((selectedAttr: any) => {
                                // find attribute details
                                const attribute = attributes.find(
                                    (attr: any) => Number(attr.id) === Number(selectedAttr.id)
                                );
                                if (!attribute) return null;

                                // filter values that belong to this attribute
                                const filteredValues = attribute.attributeTerms.filter((term: any) =>
                                    selectedAttr.values.includes(Number(term.id))
                                );

                                return (
                                    <div key={attribute.id} className="">
                                        <span
                                            className="heading !font-medium !text-[18px]"
                                            style={{ marginBottom: "10px" }}
                                        >
                                            {attribute.name}
                                        </span>

                                        <div className="flex flex-wrap gap-3">
                                            {filteredValues.map((value: any) => {
                                                const isSelected =
                                                    selectedAttributes[attribute.id] === value.id;

                                                // handle Colour attributes as color swatches
                                                if (attribute.id === "1") {
                                                    return (
                                                        <button
                                                            key={value.id}
                                                            // onClick={() =>
                                                            //     handleAttributeSelect(attribute.id, value.id)
                                                            // }
                                                            className={`w-12 h-12 rounded-[8px] common_border transition-all duration-200 hover:scale-110 
                                                                ${isSelected ? "ring-2 ring-black" : ""}`
                                                            }
                                                            style={{ backgroundColor: value.name }}
                                                            title={value.name}
                                                        />
                                                    );
                                                }

                                                // for normal text attributes
                                                return (
                                                    <button
                                                        key={value.id}
                                                        // onClick={() =>
                                                        //     handleAttributeSelect(attribute.id, value.id)
                                                        // }
                                                        className={`!px-4 !py-1 rounded-md transition-all duration-200 common_border text-[15px] ${isSelected ? "bg-black text-white" : ""
                                                            }`}
                                                    >
                                                        {value.name}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>


                    <div className="">
                        <p className="">
                            {`Description: ${productData.description}`}
                        </p>
                    </div>
                </div>
            </div>
        </>

        // <div className="product-page">

        //     <div className="product-wrapper">
        //         <div className="product-grid">
        //             <div className="gallery-section">
        //                 <div className="main-image-container">
        //                     <Swiper
        //                         modules={[Navigation, Pagination, Thumbs]}
        //                         spaceBetween={10}
        //                         navigation={true}
        //                         pagination={{ clickable: true }}
        //                         thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
        //                         className="main-swiper"
        //                     >
        //                         {productData.galleryImages.map((image: any, index: any) => (
        //                             <SwiperSlide key={index}>
        //                                 <Image
        //                                     src={image.url}
        //                                     alt={image.alt}
        //                                     className="image-cover"
        //                                     height={1350}
        //                                     width={1080}
        //                                 />
        //                             </SwiperSlide>
        //                         ))}
        //                     </Swiper>
        //                 </div>

        //                 {/* Thumbnail Slider */}
        //                 <div className="thumbnail-container">
        //                     <Swiper
        //                         onSwiper={setThumbsSwiper}
        //                         modules={[FreeMode, Navigation, Thumbs]}
        //                         spaceBetween={12}
        //                         slidesPerView={4}
        //                         freeMode={true}
        //                         watchSlidesProgress={true}
        //                         className="thumb-swiper"
        //                     >
        //                         {productData.galleryImages.map((image: any, index: any) => (
        //                             <SwiperSlide key={index}>
        //                                 <div className="thumbnail-item common_border">
        //                                     <Image
        //                                         src={image.url}
        //                                         alt={image.alt}
        //                                         className="image-cover"
        //                                         height={800}
        //                                         width={800}
        //                                     />
        //                                 </div>
        //                             </SwiperSlide>
        //                         ))}
        //                     </Swiper>
        //                 </div>
        //             </div>

        //             <div className="product-info">
        //                 <div>
        //                     <h2 className="product-title">
        //                         {productData.productName}
        //                     </h2>
        //                     <div className="product-price">
        //                         <span>{`${formatPrice(productData.price)}`}</span>
        //                     </div>
        //                 </div>

        //                 <div className="attributes-section">
        //                     {productData?.displaySelectedAttributes?.length > 0 &&
        //                         productData.displaySelectedAttributes.map((attribute: any) => (
        //                             <div key={attribute.id}>
        //                                 <span className="attribute-name">
        //                                     {attribute.name}
        //                                 </span>
        //                                 <div className="attribute-options">
        //                                     {attribute.values.map((value: any) => {
        //                                         const isSelected = selectedAttributes[attribute.id] === value.id;

        //                                         if (attribute.name.toLowerCase().includes('color')) {
        //                                             return (
        //                                                 <button
        //                                                     key={value.id}
        //                                                     onClick={() => handleAttributeSelect(attribute.id, value.id)}
        //                                                     className={`color-option common_border ${getColorClass(value.name)}`}
        //                                                     title={value.name}
        //                                                 />
        //                                             );
        //                                         }

        //                                         return (
        //                                             <button
        //                                                 key={value.id}
        //                                                 onClick={() => handleAttributeSelect(attribute.id, value.id)}
        //                                                 className="text-option common_border"
        //                                             >
        //                                                 {value.name}
        //                                             </button>
        //                                         );
        //                                     })}
        //                                 </div>
        //                             </div>
        //                         ))}
        //                 </div>

        //                 <div className="product-description">
        //                     <p>{`Description: ${productData.description}`}</p>
        //                 </div>
        //             </div>
        //         </div>
        //     </div>
        // </div>

    );
};

export default ProductDetailsComponent;