"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import darklogoimg from "../../../assets/images/logoImg/logo-b.png";
import whitelogoimg from "../../../assets/images/logoImg/logo-w.png";
import Link from "next/link";
import ThemeToggle from "@/components/adminComponents/ThemeToggle";
import { useThemeContext } from "@/components/adminComponents/ThemeContext";
import homeicon from "../../../assets/images/bottomTab/logoDarkShort.png";
import exploreicon from "../../../assets/images/bottomTab/home.png";
import carticon from "../../../assets/images/bottomTab/cart.png";
import ordersicon from "../../../assets/images/bottomTab/orders.png";
import liveicon from "../../../assets/images/bottomTab/live.png";
import verify from "../../../assets/images/bottomTab/verify.webp";
import sellericon from "../../../assets/images/bottomTab/seller.png";
import catalougeicon from "../../../assets/images/bottomTab/catalog.png";
import walleticon from "../../../assets/images/bottomTab/wallet.png";
import reelIconicon from "../../../assets/images/bottomTab/reel.png";
import storeicon from "../../../assets/images/bottomTab/store.png";
import { useClientAuth } from "@/contexts/ClientAuthContext";
import { detectPlatform } from "@/lib/common";



const ClientSidebar = () => {
  const { isMobile, isStandalone, platform } = detectPlatform();
  const { theme } = useThemeContext();
  const { user, sellerDetails, sellerProfile } = useClientAuth();
  const currentPath = usePathname();

  useEffect(() => {
    if (window.innerWidth <= 991) {
      const sidebar = document.querySelector(".ClientSidebar_wrap");
      const header = document.querySelector(".clientHeader_wrap");
      const adminbody = document.querySelector(".Clientbody_wrap");
      const footer = document.querySelector(".ClientFooter_wrap");

      sidebar?.classList.add("maxclient");
      header?.classList.add("maxclient");
      adminbody?.classList.add("maxclient");
      footer?.classList.add("maxclient");
    }
  }, []);


  useEffect(() => {
    if (user?.role?.title === "seller") {
      sellerProfile();
    }
  }, [user]);

  const sidebarLink = [
    {
      id: 1,
      icon: homeicon,
      name: "Home",
      link: "/",
    },
    {
      id: 2,
      icon: exploreicon,
      name: "Explore",
      link: "/explore",
    },
    {
      id: 3,
      icon: carticon,
      name: "Cart",
      link: (isMobile && !isStandalone) && platform === "ios" ? `${process.env.NEXT_PUBLIC_APP_DOMAIN}/cart` : platform === "android" ? `${process.env.NEXT_PUBLIC_APP_DOMAIN}/cart` : "/download-app",
    },
    {
      id: 5,
      icon: liveicon,
      name: "Live",
      link: (isMobile && !isStandalone) && platform === "ios" ? `${process.env.NEXT_PUBLIC_APP_DOMAIN}/live` : platform === "android" ? `${process.env.NEXT_PUBLIC_APP_DOMAIN}/live` : "/downloadapp2",
    },
    // {
    //   id: 6,
    //   icon: sellericon,
    //   rightIcon: user?.approval_status?.title === "approved" ? verify : "",
    //   name: user !== null && user?.role?.title === "seller" ? sellerDetails !== null && sellerDetails?.sellerProfile?.business_name : "Become Seller",
    //   link: user?.approval_status?.title === "pending" ? "/approval" : "/seller-registration",
    // },
  ];


  const sellerSidebarLink = [
    {
      id: 1,
      icon: catalougeicon,
      name: "Catalogue",
      link: "/seller/catalogue",
    },
    {
      id: 2,
      icon: ordersicon,
      name: "My Orders",
      link: "/seller/my-orders",
    },
    {
      id: 3,
      icon: walleticon,
      name: "My Wallet",
      link: "/seller/my-wallet",
    },
    {
      id: 4,
      icon: reelIconicon,
      name: "Reels",
      link: "/seller/reels",
    },
    // {
    //   id: 5,
    //   icon: liveicon,
    //   name: "Live",
    //   link: "/seller/live",
    // },
    {
      id: 6,
      icon: storeicon,
      name: "Store Front",
      link: "/seller/store-front",
    },
  ]

  const handleLogout = () => {
    console.log("Logout clicked");
  };


  const [updateedSidebar, setUpdatedSidebar] = useState<any>(sidebarLink);

  // useEffect(() => {
  //   console.log(user, "hjbsdfjgsdfghsdfjgsfsdgjhf")
  //   if (user && user !== null) {
  //     setUpdatedSidebar((prev: any) => [
  //       ...prev,
  //       {
  //         id: 6,
  //         icon: sellericon,
  //         rightIcon: user?.approval_status?.title === "approved" ? verify : "",
  //         name: user !== null && user?.role?.title === "seller" && sellerDetails !== null ? sellerDetails?.sellerProfile?.business_name : "Become Seller",
  //         link: user?.approval_status?.title === "pending" ? "/approval" : user?.approval_status?.title === "rejected" ? "/approval" : "/seller-registration",
  //       },
  //     ])
  //   }
  //   if (user === null) {
  //     setUpdatedSidebar(sidebarLink.filter((item) => item.name !== "Become Seller"));
  //   }
  //   else if (user?.role?.title === "seller") {
  //     setUpdatedSidebar(sellerSidebarLink);
  //   }
  //   else {
  //     setUpdatedSidebar(sidebarLink);
  //   }
  // }, [user])

  useEffect(() => {
    if (user && !currentPath?.startsWith("/seller/")) {
      const newSidebarLinks: any = [...sidebarLink];

      if (user !== null) {
        newSidebarLinks.push(
          {
            id: 4,
            icon: ordersicon,
            name: "Orders",
            link: "/orders",
          }

        )
      }

      // Check user role and approval status
      if (user?.role?.title === "buyer") {
        newSidebarLinks.push({
          id: 6,
          icon: sellericon,
          name: "Become a Seller",
          link: "/seller-registration",
        });
        newSidebarLinks.push();
      } else if (user?.role?.title === "seller") {
        if (user?.approval_status?.title === "pending" || user?.approval_status?.title === "rejected") {
          newSidebarLinks.push({
            id: 7,
            icon: sellericon,
            name: sellerDetails ? sellerDetails?.sellerProfile?.business_name : "Become a Seller",
            link: "/approval",
          });
        } else if (user?.approval_status?.title === "approved") {
          newSidebarLinks.push({
            id: 8,
            rightIcon: user?.approval_status?.title === "approved" ? verify : "",
            icon: sellericon,
            name: sellerDetails && sellerDetails.sellerProfile.business_name,
            link: "/seller/catalogue",
          });
        }
      }

      setUpdatedSidebar(newSidebarLinks);
    } else if (currentPath?.startsWith("/seller/")) {
      setUpdatedSidebar(sellerSidebarLink);
    }

    else {
      setUpdatedSidebar(sidebarLink);
    }
  }, [user, sellerDetails]);


  return (
    <div className="ClientSidebar_wrap">
      <div className="top_wrap">
        <Link className="logo" href="/">
          <Image
            src={theme === "dark" ? whitelogoimg : darklogoimg}
            width={150}
            height={150}
            alt="logo"
          />
          {/* <FallbackImage src={theme === "dark" ? whitelogoimg : darklogoimg} defaultSrc={theme === "dark" ? whitelogoimg : darklogoimg} height={150} width={150} alt="logo" /> */}
        </Link>
      </div>

      <ul className="Clintsidebarmenu_list">
        {updateedSidebar.map((item: any) => {
          const isActive =
            currentPath === item.link ||
            (item.link !== "/" && currentPath.startsWith(item.link));

          return (
            <li key={item.id} className={isActive ? "active" : ""}>
              <Link
                href={item.link || "#"}
                className={`menu-item ${isActive ? "active" : ""}`}
                onClick={(e) => {
                  if (item.name === "Logout") {
                    e.preventDefault();
                    handleLogout();
                  }
                }}
              >
                <Image src={item.icon} className="linkicon" width={20} height={20} alt="icon" />
                <span className="mname">{item.name}</span>
                {item?.rightIcon && (
                  <Image src={item.rightIcon} className="rightIcon" width={20} height={20} alt="icon" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <ThemeToggle />
    </div>
  );
};

export default ClientSidebar;
