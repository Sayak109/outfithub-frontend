"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Pagination, Navigation } from 'swiper/modules';
import profileImg1 from '../../../assets/images/profile1.jpg';
import { put } from '@/lib/api';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { useRouter } from 'next/navigation';

const ClientStories = () => {
  const router = useRouter();
  const [allSellerLive, setAllSellerLive] = useState<any[]>([]);
  const [allSellers, setAllSellers] = useState<any[]>([]);

  const fetchLiveSellers = async () => {
    try {
      const res = await put('/customer/live');
      if (res?.data?.success) {
        setAllSellerLive(res?.data?.data?.Live || []);
      }
    } catch (error: any) {
      console.error("Error fetching live sellers:", error.message);
    }
  };

  const fetchAllSellers = async () => {
    try {
      const getSellers = await put(`/allsellers`);
      if (getSellers?.data?.success) {
        const validTopSellers = (getSellers?.data?.data?.TopSeller || []).filter(
          (seller: any) => seller.sellerStoreFront
        );
        setAllSellers(validTopSellers);
      }
    } catch (error: any) {
      console.error("Error fetching top sellers:", error.message);
    }
  };

  useEffect(() => {
    fetchLiveSellers();
    fetchAllSellers();
  }, []);

  const sellersToShow = allSellerLive?.length > 0 ? allSellerLive : allSellers;

  const handleSellerClick = (seller: any) => {
    if (allSellerLive?.length > 0) {
      window.location.href = `${process.env.NEXT_PUBLIC_APP_DOMAIN}/live?liveId=${seller?.id}`;
      // console.log("Live seller clicked:", seller);
    } else {
      if (seller?.sellerStoreFront?.link) {
        router.push(`/${seller.sellerStoreFront.link}`);
      }
    }
  };

  return (
    <>
      {sellersToShow && sellersToShow.length > 0 && (
        <section className="clientStories_sec">
          <h2 className="heading !mb-2">
            {allSellerLive?.length > 0 ? "Live Sellers" : "Top Sellers"}
          </h2>

          <Swiper
            slidesPerView={3}
            spaceBetween={35}
            breakpoints={{
              480: { slidesPerView: 4, spaceBetween: 45 },
              576: { slidesPerView: 5, spaceBetween: 50 },
              768: { slidesPerView: 6, spaceBetween: 45 },
              991: { slidesPerView: 4, spaceBetween: 50 },
              1199: { slidesPerView: 5, spaceBetween: 50 },
              1366: { slidesPerView: 7, spaceBetween: 50 },
            }}
            navigation={true}
            modules={[Pagination, Navigation]}
            className="mySwiper"
          >
            {sellersToShow.map((seller: any) => (
              <SwiperSlide
                key={seller?.id || seller?.sellerId}
                onClick={() => handleSellerClick(seller)}
                className="cursor-pointer"
              >
                <div className="LiveSellers_profile cursor-pointer">
                  <div className="image_wrap">
                    <FallbackImage
                      src={
                        allSellerLive?.length > 0
                          ? seller?.seller?.sellerProfile?.business_logo
                          : seller?.sellerProfile?.business_logo
                      }
                      defaultSrc={profileImg1}
                      height={500}
                      width={500}
                    />
                  </div>
                </div>
                <span>
                  {allSellerLive?.length > 0
                    ? seller?.seller?.sellerProfile?.business_name
                    : seller?.sellerProfile?.business_name}
                </span>
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}
    </>
  );
};

export default ClientStories;
