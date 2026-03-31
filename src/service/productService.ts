"use client";

import { get, put } from "@/lib/api";


// Mock product data
const MOCK_PRODUCTS: any = [
    {
        id: 1,
        name: "Premium Organic Oil",
        details: "Cold-pressed essential oil blend",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 29.99
    },
    {
        id: 2,
        name: "Natural Face Serum",
        details: "Vitamin C enriched anti-aging serum",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 45.00
    },
    {
        id: 3,
        name: "Herbal Body Lotion",
        details: "Moisturizing lotion with natural herbs",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 24.99
    },
    {
        id: 4,
        name: "Essential Oil Blend",
        details: "Aromatherapy blend for relaxation",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 35.50
    },
    {
        id: 5,
        name: "Natural Hair Oil",
        details: "Nourishing oil for healthy hair",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 32.00
    },
    {
        id: 6,
        name: "Vitamin E Cream",
        details: "Anti-aging cream with vitamin E",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 38.99
    },
    {
        id: 7,
        name: "Coconut Body Oil",
        details: "Pure coconut oil for body care",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 22.50
    },
    {
        id: 8,
        name: "Rejuvenating Serum",
        details: "Advanced formula for skin renewal",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 52.00
    },
    {
        id: 9,
        name: "Argan Oil Treatment",
        details: "Pure argan oil for hair and skin",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 41.99
    },
    {
        id: 10,
        name: "Botanical Extract",
        details: "Natural botanical extract blend",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 28.75
    },
    {
        id: 11,
        name: "Luxury Face Oil",
        details: "Premium facial oil with rare botanicals",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 65.00
    },
    {
        id: 12,
        name: "Healing Balm",
        details: "Multi-purpose healing balm",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 19.99
    },
    {
        id: 13,
        name: "Rose Hip Oil",
        details: "Pure rose hip seed oil",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 33.50
    },
    {
        id: 14,
        name: "Anti-Aging Complex",
        details: "Advanced anti-aging formula",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 58.99
    },
    {
        id: 15,
        name: "Jojoba Oil Pure",
        details: "100% pure jojoba oil",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 26.25
    },
    {
        id: 16,
        name: "Peptide Serum",
        details: "Advanced peptide complex serum",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 72.00
    },
    {
        id: 17,
        name: "Natural Body Butter",
        details: "Rich moisturizing body butter",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 31.99
    },
    {
        id: 18,
        name: "Hyaluronic Acid",
        details: "Pure hyaluronic acid serum",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 44.50
    },
    {
        id: 19,
        name: "Sweet Almond Oil",
        details: "Cold-pressed sweet almond oil",
        image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 18.75
    },
    {
        id: 20,
        name: "Retinol Night Cream",
        details: "Gentle retinol night treatment",
        image: "https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400",
        price: 49.99
    }
];

const PRODUCTS_PER_PAGE = 12;

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// export const fetchProducts = async (page: number) => {
//     // Simulate network delay
//     await delay(800);

//     // Simulate random error (5% chance)
//     if (Math.random() < 0.05) {
//         throw new Error('Failed to fetch products');
//     }


//     let startIndex;
//     let endIndex;
//     let products;
//     let totalPages;
//     try {
//         const allProduct = await put("/seller-product", {
//             "page": page,
//             "rowsPerPage": PRODUCTS_PER_PAGE
//             // "status_id":1
//             // "approval_status_id":2
//             // "search":"sunglasses"
//         });
//         if (allProduct?.data?.success) {
//             console.log(allProduct?.data?.data, "sjfhshjfhjfhjsdfh");
//         }
//     } catch (error) {

//     }

//     startIndex = (page - 1) * PRODUCTS_PER_PAGE;
//     endIndex = startIndex + PRODUCTS_PER_PAGE;
//     products = MOCK_PRODUCTS.slice(startIndex, endIndex);

//     totalPages = Math.ceil(MOCK_PRODUCTS.length / PRODUCTS_PER_PAGE);

//     return {
//         products,
//         currentPage: page,
//         totalPages,
//         hasMore: page < totalPages
//     };
// };




export const fetchProducts = async (page: number) => {
    // Simulate network delay
    // await delay(800);

    // Simulate random error (5% chance)
    // if (Math.random() < 0.05) {
    //     throw new Error('Failed to fetch products');
    // }

    let startIndex;
    let endIndex;
    let products;
    let totalPages;

    try {
        // Fetch products from the server
        const allProduct = await put("/seller-product", {
            "page": page,
            "rowsPerPage": PRODUCTS_PER_PAGE
            // Uncomment and modify these lines as needed
            // "status_id": 1,
            // "approval_status_id": 2,
            // "search": "sunglasses"
        });

        // Check if the API response is successful
        if (allProduct?.data?.success) {
            products = allProduct?.data?.data?.Product; // Use the data from the API response
            totalPages = Math.ceil(allProduct.data.data?.Total / PRODUCTS_PER_PAGE); // Assuming totalCount is provided in the response
        } else {
            // Handle the case where the API response is not successful
            // console.error("Failed to fetch products from API:", allProduct?.data?.message);
            // Fallback to mock data if needed
            products = MOCK_PRODUCTS.slice((page - 1) * PRODUCTS_PER_PAGE, page * PRODUCTS_PER_PAGE);
            totalPages = Math.ceil(MOCK_PRODUCTS.length / PRODUCTS_PER_PAGE);
        }
    } catch (error) {
        console.error("Error fetching products:", error);
        // Fallback to mock data in case of an error
        products = MOCK_PRODUCTS.slice((page - 1) * PRODUCTS_PER_PAGE, page * PRODUCTS_PER_PAGE);
        totalPages = Math.ceil(MOCK_PRODUCTS.length / PRODUCTS_PER_PAGE);
    }

    return {
        products,
        currentPage: page,
        totalPages,
        hasMore: page < totalPages
    };
};
