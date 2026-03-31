'use client';
import React, { useEffect, useState } from 'react'
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard'
import RoleGuard from '@/components/adminComponents/RoleGuard'
import { del, patch, put } from '@/lib/api';
import Link from 'next/link'
import Image from 'next/image';
import defaultImage from "../../../../src/assets/images/default_image.jpg";
import { approvalColors, approvalStatusList } from '@/lib/seed.enum';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import ToggleSwitch from '@/components/adminComponents/ToggleSwitch';
import Pagination from '@/components/adminComponents/pagination';
import { useRouter } from 'next/navigation';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { Info } from 'lucide-react';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';

const Products = () => {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']} >
                <AllProducts />
            </RoleGuard>
        </AuthGuard>
    )
}

export default Products


const columns = [
    // { key: 'no', label: 'No' },
    { key: 'product', label: 'Product' },
    { key: 'category', label: 'Category' },
    { key: 'sub_category', label: 'Sub Category' },
    { key: 'product_code', label: 'Product Code' },
    { key: 'price', label: 'Price' },
    { key: 'shipping_charges', label: 'Shipping Charges' },
    { key: 'status', label: 'Status' },
    { key: 'new_collection', label: 'New Collection' },
    { key: 'out_of_stock', label: 'Out of Stock' },
    { key: 'action', label: 'Action' },
];


const AllProducts = () => {

    const router = useRouter();

    const [getAllProducts, setGetAllProducts] = useState<any>(null);
    const [isNewCollection, setIsNewCollection] = useState(true)
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalData, setTotalData] = useState(0);

    const totalRows = totalData;
    const startIdx = (currentPage - 1) * rowsPerPage;

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalData / rowsPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalData / rowsPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const getProducts = async () => {
        try {
            const res = await put('/product', {
                "page": currentPage,
                "rowsPerPage": rowsPerPage,
                // "status_id":1
                // "approval_status_id":2
                "search": debouncedSearch
            });

            if (res?.data?.success) {
                setGetAllProducts(res?.data?.data?.Product);
                setTotalData(res?.data?.data?.Total);
                console.log(res?.data?.data?.Product, "products");
            }
        } catch (error: any) {
            console.log(error.message)
        }
    };

    useEffect(() => {
        getProducts();
    }, [debouncedSearch, currentPage, rowsPerPage]);


    // function to fetch trial requests
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);


    const updateProductStatus = async (id: number, field: string, value: boolean) => {
        try {
            const res = await patch(`/product/${id}`, {
                [field]: value
            });

            if (res?.data?.success) {
                getProducts();
            }
            console.log(`Updated ${field} to ${value} for product ${id}`);
        } catch (err) {
            console.error('Failed to update product status:', err);
        }
    };


    const handleToggle = (id: number, field: 'new_collection' | 'out_of_stock', value: boolean, product: any) => {
        setGetAllProducts((prevProducts: any) =>
            prevProducts.map((product: any) =>
                product.id === id ? { ...product, [field]: value } : product
            )
        );
        const payload = {
            "out_of_stock": field === 'out_of_stock' ? value : product?.out_of_stock,
            "new_collection": field === 'new_collection' ? value : product?.new_collection,
        }

        console.log(product, id, field, value, payload, "product");

        // Optional: send API request to update backend
        updateProductStatus(id, field, value);
    };


    const [productDeleteModalOpel, setProductDeleteModalOpel] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const handleProductDelete = (product: any) => {
        setSelectedProduct(product);
        setProductDeleteModalOpel(true);
    };

    const handleProductDeleteConfirm = async () => {
        try {
            const res = await del(`/product/${selectedProduct?.id}`);
            if (res?.data?.success) {
                _SUCCESS(res?.data?.message || "Product deleted successfully.");
                getProducts();
                setProductDeleteModalOpel(false);
            }
        } catch (error) {
            console.log(error);
        }

    }

    return (
        <AdminLayout>
            <div className="dashtop_part">
                <h2 className='heading'>Product</h2>

                <div className='wraper'>

                    <Link href="/admin/products/create-product" className='btn common_btn2'>
                        <i className="fa-solid fa-plus"></i>
                        {`Add Product`}
                    </Link>

                    <div className='searchbar_box'>
                        <input
                            type='search'
                            placeholder='Search here'
                            value={searchTerm}
                            onChange={(e: any) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                        <span className='search_btn btn'></span>
                    </div>

                    {/* <div className='filter_box'>

                        </div> */}
                </div>

            </div>
            <div className="adminCard_table">
                <table className='table'>
                    <thead>
                        <tr className=''>
                            {
                                columns.map((col: any) => (
                                    <th key={col.key} className="" >
                                        {col.label}
                                    </th>
                                ))
                            }
                        </tr>
                    </thead>
                    <tbody>
                        {
                            getAllProducts?.length > 0 ? getAllProducts.map((product: any, idx: any) => {
                                const images = product?.images || [];
                                const mainImage = images.find((img: any) => img?.main_image && img?.src);
                                const fallbackImage = images.find((img: any) => img?.src);
                                const imageSrc = mainImage?.src || fallbackImage?.src || defaultImage;


                                return (
                                    <tr key={product?.id}>
                                        {/* <td>
                                            <span className='!text-center '>{idx + 1}</span>
                                        </td> */}
                                        <td>
                                            <div className="flex items-center  gap-3">
                                                <FallbackImage src={imageSrc} defaultSrc={defaultImage} height={50} width={50} className='!w-[40px] !h-[40px] !m-0 rounded-full' />
                                                <span className='text-left'>{product?.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className='!text-center '>{product?.categories?.length > 0 ? product?.categories[0]?.name : "--"}</span>
                                        </td>
                                        <td>
                                            <span>{product?.categories?.length > 0 ? product?.categories[1]?.name : "--"}</span>
                                        </td>
                                        <td>
                                            <span>{product?.sku !== "" ? product?.sku : "--"}</span>
                                        </td>
                                        <td>
                                            <span>{product?.mrp !== "" ? product?.mrp : "--"}</span>
                                        </td>
                                        <td>
                                            <span>{product?.shipping !== "" ? product?.shipping : "--"}</span>
                                        </td>
                                        <td>
                                            <span className={`${approvalColors[product?.approval_status?.title?.toLowerCase()]} !px-3 !py-1 rounded-full flex items-center justify-center capitalize`}>
                                                {product?.approval_status?.title}
                                            </span>
                                        </td>
                                        <td>
                                            <ToggleSwitch
                                                enabled={product?.new_collection}
                                                onToggle={(val: boolean) => handleToggle(product?.id, 'new_collection', val, product)}
                                                id={product?.id}
                                            />
                                        </td>
                                        <td>
                                            <ToggleSwitch
                                                enabled={product?.out_of_stock}
                                                onToggle={(val: boolean) => handleToggle(product?.id, 'out_of_stock', val, product)}
                                                id={product?.id}
                                            />
                                        </td>
                                        <td>
                                            <div className='flex items-center gap-2'>
                                                <CustomTooltip content='Info'>
                                                    <i className='fa-solid fa-circle-info cursor-pointer' onClick={() => router?.push(`/admin/products/create-product?id=${product?.id}&edit=false`)}></i>
                                                </CustomTooltip>
                                                <CustomTooltip content='Edit'>
                                                    <i className="fa-solid fa-pen-to-square cursor-pointer"
                                                        onClick={() => router?.push(`/admin/products/create-product?id=${product?.id}&edit=true`)}>
                                                    </i>
                                                </CustomTooltip>
                                                <CustomTooltip content='Delete'>
                                                    <i className=" fa-solid fa-trash-can  cursor-pointer" onClick={() => handleProductDelete(product)}></i>
                                                </CustomTooltip>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                                :
                                <tr>
                                    <td colSpan={80000} className='!text-center'>No Data Found</td>
                                </tr>
                        }
                    </tbody>

                </table>
            </div>
            <div>
                <Pagination
                    currentPage={currentPage}
                    totalData={totalData}
                    rowPerPage={rowsPerPage}
                    handlePage={handlePage}
                    handlePrev={handlePrev}
                    handleNext={handleNext}
                    handleFirst={handleFirst}
                    handleLast={handleLast}
                    handleRowPerPage={handleRowPerPage}
                // total={totalData}
                />
            </div>



            {/* Product Delete Modal */}
            <CommonModal open={productDeleteModalOpel} onClose={() => setProductDeleteModalOpel(false)} title="Delete Product" className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div>
                    <p className=''>Are you sure you want to delete this product?</p>
                    <div className='flex justify-end gap-3 mt-5'>
                        <button className='common_btn2_active' onClick={() => setProductDeleteModalOpel(false)} >Cancel</button>
                        <button className='common_btn2' onClick={handleProductDeleteConfirm}>Delete</button>
                    </div>
                </div>
            </CommonModal>
            {/* Product Delete Modal */}






        </AdminLayout>
    )
}


