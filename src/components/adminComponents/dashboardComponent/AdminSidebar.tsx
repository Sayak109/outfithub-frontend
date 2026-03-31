"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import darklogoimg from "../../../assets/images/logoImg/logo-b.png";
import whitelogoimg from "../../../assets/images/logoImg/logo-w.png";
import { useThemeContext } from "../ThemeContext";
import profileimg from "../../../assets/images/profile.jpg";
import { useAuth } from "@/contexts/AdminAuthContext";
import ThemeToggle from "../ThemeToggle";
import Link from "next/link";
import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import parse from "html-react-parser";
import { BadgePercent, BadgeQuestionMark, Banknote, BanknoteArrowUp, BellDot, BellRing, Bolt, Box, ClipboardMinus, Film, LayoutDashboard, LogOut, Logs, Mail, MessageCircleMore, NotebookText, Package, Ruler, Settings, ShieldBan, ShoppingBasket, ShoppingCart, TicketPercent, TicketX, TrendingUp, Truck, User, UserCog, UserLock, Users, Video, Wallet } from "lucide-react";
// import { AdminSidebarLink as sidebarLink } from "@/lib/data"







{/* <LayoutDashboard /> */ }



const AdminSidebar = () => {
  const { theme } = useThemeContext();


  const sidebarLink = [
    {
      id: 1,
      icon: <LayoutDashboard />,
      name: "Dashboard",
      link: "/admin/dashboard",
      roles: ["admin", "operator"],
    },
    {
      id: 2,
      icon: <User />,
      name: "Profile",
      link: "/admin/profile",
      roles: ["admin", "operator"],
    },
    {
      id: 3,
      icon: <Package />,
      name: "Product Request",
      link: "/admin/product-request",
      roles: ["admin", "operator"],
    },
    {
      id: 4,
      icon: <Box />,
      name: "Products",
      link: "/admin/products",
      roles: ["admin", "operator"],
    },
    {
      id: 5,
      icon: <Logs />,
      name: "Categories",
      link: "/admin/categories",
      roles: ["admin", "operator"],
    },
    {
      id: 6,
      icon: <Ruler />,
      name: "Attributes",
      link: "/admin/attributes",
      roles: ["admin", "operator"],
    },
    {
      id: 7,
      icon: <UserCog />,
      name: "Operator",
      link: "/admin/operator",
      roles: ["admin"],
    },
    {
      id: 8,
      icon: <UserLock />,
      name: "Seller",
      link: "/admin/seller",
      roles: ["admin", "operator"],
    },
    {
      id: 9,
      icon: <Users />,
      name: "Buyer",
      link: "/admin/buyer",
      roles: ["admin", "operator"],
    },
    {
      id: 10,
      icon: <Film />,
      name: "Reels",
      link: "/admin/reels",
      roles: ["admin", "operator"],
    },
    {
      id: 11,
      icon: <Video />,
      name: "Live",
      link: "/admin/live",
      roles: ["admin", "operator"],
    },
    {
      id: 12,
      icon: <ShoppingCart />,
      name: "Orders",
      roles: ["admin", "operator"],
      sublinks: [
        {
          id: 13,
          icon: <ShoppingBasket />,
          name: "All Orders",
          link: "/admin/orders",
          roles: ["admin", "operator"],
        },
        {
          id: 14,
          icon: <TicketX />,
          name: "Return Orders",
          link: "/admin/return-orders",
          roles: ["admin", "operator"],
        },
        {
          id: 15,
          icon: <TicketPercent />,
          name: "Return Orders %",
          link: "/admin/return-orders-percentage",
          roles: ["admin", "operator"],
        },
      ],
    },
    {
      id: 16,
      icon: <Banknote />,
      name: "Payout Management",
      link: "/admin/payout-management",
      roles: ["admin"],
    },
    {
      id: 17,
      icon: <Wallet />,
      name: "Wallet",
      link: "/admin/wallet",
      roles: ["admin"],
    },
    {
      id: 18,
      icon: <ShieldBan />,
      name: "Blocked Keywords",
      link: "/admin/blocked-keywords",
      roles: ["admin", "operator"],
    },
    {
      id: 19,
      icon: <BadgePercent />,
      name: "Promo Code",
      link: "/admin/coupon",
      roles: ["admin", "operator"],
    },
    {
      id: 20,
      icon: <BellRing />,
      name: "Notification",
      // link: "/admin/pages",
      roles: ["admin", "operator"],
      sublinks: [
        {
          id: 21,
          icon: <BellDot />,
          name: "Push Notification",
          link: "/admin/notification/app-notification",
          roles: ["admin", "operator"],
        },
        {
          id: 22,
          icon: <Mail />,
          name: "Email Notification",
          link: "/admin/notification/email-notification",
          roles: ["admin", "operator"],
        },
      ],
    },
    {
      id: 23,
      icon: <NotebookText />,
      name: "Pages",
      link: "/admin/pages",
      roles: ["admin", "operator"],
    },
    // {
    //   id: 24,
    //   icon: <Logs />,
    //   name: "Menu",
    //   link: "/admin/menu",
    //   roles: ["admin", "operator"],
    // },
    {
      id: 25,
      icon: <BadgeQuestionMark />,
      name: "FAQs",
      link: "/admin/faqs",
      roles: ["admin", "operator"],
    },
    {
      id: 26,
      icon: <MessageCircleMore />,
      name: "Product review",
      link: "/admin/product-review",
      roles: ["admin", "operator"],
    },
    {
      id: 27,
      icon: <UserCog />,
      name: "User Account",
      link: "/admin/user-account",
      roles: ["admin", "operator"],
    },
    {
      id: 28,
      icon: <ClipboardMinus />,
      name: "Log Report ",
      link: "/admin/log-report",
      roles: ["admin"],
    },
    {
      id: 29,
      icon: <Settings />,
      name: "Settings",
      sublinks: [
        {
          id: 30,
          icon: <Settings />,
          name: "General Setting",
          link: "/admin/settings/general-settings",
          roles: ["admin"],
        },
        {
          id: 31,
          icon: <Bolt />,
          name: "App Setting",
          link: "/admin/settings/app-settings",
          roles: ["admin"],
        },
        {
          id: 32,
          icon: <BanknoteArrowUp />,
          name: "Payment Setting",
          link: "/admin/settings/payment-settings",
          roles: ["admin"],
        },
        {
          id: 33,
          icon: <Truck />,
          name: "Delivery Setting",
          link: "/admin/settings/delivery-settings",
          roles: ["admin"],
        },
        {
          id: 34,
          icon: <TrendingUp />,
          name: "Seo Setting",
          link: "/admin/settings/seo-settings",
          roles: ["admin"],
        },
      ],
      roles: ["admin"],
    },
    {
      id: 35,
      icon: <LogOut />,
      name: "Logout",
      sublinks: [],
      roles: ["admin", "operator"],
    },
  ];

  // const sidebarLink = [
  //   {
  //     id: 1,
  //     icon: "fa-solid fa-chart-line",
  //     name: "Dashboard",
  //     link: "/admin/dashboard",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 2,
  //     icon: "fa-solid fa-user",
  //     name: "Profile",
  //     link: "/admin/profile",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 3,
  //     icon: "fa-solid fa-box-archive",
  //     name: "Product Request",
  //     link: "/admin/product-request",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 4,
  //     icon: "fa-solid fa-boxes-stacked",
  //     name: "Products",
  //     link: "/admin/products",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 5,
  //     icon: "fa-solid fa-layer-group",
  //     name: "Categories",
  //     link: "/admin/categories",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 6,
  //     icon: "fa-solid fa-tag",
  //     name: "Attributes",
  //     link: "/admin/attributes",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 7,
  //     icon: "fa-solid fa-headset",
  //     name: "Operator",
  //     link: "/admin/operator",
  //     roles: ["admin"],
  //   },
  //   {
  //     id: 8,
  //     icon: "fa-solid fa-shop",
  //     name: "Seller",
  //     link: "/admin/seller",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 9,
  //     icon: "fa-solid fa-users",
  //     name: "Buyer",
  //     link: "/admin/buyer",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 10,
  //     icon: "fa-solid fa-video",
  //     name: "Reels",
  //     link: "/admin/reels",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 11,
  //     icon: "fas fa-broadcast-tower",
  //     name: "Live",
  //     link: "/admin/live",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 12,
  //     icon: "fa-solid fa-cart-shopping",
  //     name: "Orders",
  //     // link: "/admin/orders",
  //     roles: ["admin", "operator"],
  //     sublinks: [
  //       {
  //         id: 20,
  //         icon: "fa-solid fa-basket-shopping",
  //         name: "All Orders",
  //         link: "/admin/orders",
  //         roles: ["admin", "operator"],
  //       },
  //       {
  //         id: 21,
  //         icon: "fa-solid fa-bag-shopping",
  //         name: "Return Orders",
  //         link: "/admin/return-orders",
  //         roles: ["admin", "operator"],
  //       },
  //       {
  //         id: 22,
  //         icon: "fa-solid fa-percent",
  //         name: "Return Orders %",
  //         link: "/admin/return-orders-percentage",
  //         roles: ["admin", "operator"],
  //       },
  //     ],
  //   },
  //   // {
  //   //   id: 13,
  //   //   icon: "fa-solid fa-box-open",
  //   //   name: "Order return",
  //   //   link: "/admin/order-return",
  //   //   roles: ["admin", "operator"],
  //   // },
  //   {
  //     id: 14,
  //     icon: "fa-solid	fa-money-bill-wave",
  //     name: "Payout Management",
  //     link: "/admin/payout-management",
  //     roles: ["admin"],
  //   },
  //   {
  //     id: 15,
  //     icon: "fa-solid fa-wallet",
  //     name: "Wallet",
  //     link: "/admin/wallet",
  //     roles: ["admin"],
  //   },
  //   {
  //     id: 16,
  //     icon: "fa-solid fa-lock",
  //     name: "Blocked Keywords",
  //     link: "/admin/blocked-keywords",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 17,
  //     icon: "fa-solid fa-gift",
  //     name: "Promo Code",
  //     link: "/admin/coupon",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 25,
  //     icon: "fa-solid fa-bell",
  //     name: "Notification",
  //     // link: "/admin/pages",
  //     roles: ["admin", "operator"],
  //     sublinks: [
  //       {
  //         id: 26,
  //         icon: "fa-solid fa-bell",
  //         name: "Push Notification",
  //         link: "/admin/notification/app-notification",
  //         roles: ["admin", "operator"],
  //       },
  //       {
  //         id: 27,
  //         icon: "fa-solid fa-envelope",
  //         name: "Email Notification",
  //         link: "/admin/notification/email-notification",
  //         roles: ["admin", "operator"],
  //       },
  //     ],
  //   },
  //   {
  //     id: 26,
  //     icon: "fa-solid fa-pager",
  //     name: "Pages",
  //     link: "/admin/pages",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 24,
  //     icon: "fa-solid fas fa-circle-question",
  //     name: "FAQs",
  //     link: "/admin/faqs",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 13,
  //     icon: "fa-solid fa-comment-dots",
  //     name: "Product review",
  //     link: "/admin/product-review",
  //     roles: ["admin", "operator"],
  //   },
  //   {
  //     id: 18,
  //     icon: "fa-solid fa-file",
  //     name: "Log Report ",
  //     link: "/admin/log-report",
  //     roles: ["admin"],
  //   },
  //   {
  //     id: 19,
  //     icon: "fa-solid fa-gear",
  //     name: "Settings",
  //     sublinks: [
  //       {
  //         id: 20,
  //         icon: "fas fa-mobile-alt",
  //         name: "App Setting",
  //         link: "/admin/settings/app-settings",
  //         roles: ["admin"],
  //       },
  //       {
  //         id: 21,
  //         icon: "fa-solid fa-credit-card",
  //         name: "Payment Setting",
  //         link: "/admin/settings/payment-settings",
  //         roles: ["admin"],
  //       },
  //       {
  //         id: 22,
  //         icon: "fa-solid fa-truck-fast",
  //         name: "Delivery Setting",
  //         link: "/admin/settings/delivery-settings",
  //         roles: ["admin"],
  //       },
  //       {
  //         id: 28,
  //         icon: "fa-solid fa-arrow-trend-up",
  //         name: "Seo Setting",
  //         link: "/admin/settings/seo-settings",
  //         roles: ["admin"],
  //       },
  //     ],
  //     roles: ["admin"],
  //   },
  //   {
  //     id: 23,
  //     icon: "fa-solid fa-arrow-right-from-bracket",
  //     name: "Logout",
  //     sublinks: [],
  //     roles: ["admin", "operator"],
  //   },
  // ];

  // <i class="fa-solid fa-car-side"></i>

  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const currentPath: any = usePathname();
  const { user, logout } = useAuth();
  // if (!user) return null;

  // const handleClose = () => {
  //   const sidebar: HTMLElement | null = document.querySelector('.adminSidebar_wrap');
  //   if (sidebar) {
  //     sidebar.classList.toggle('maxadmin');
  //   }
  // };

  const [menuId, setMenuId] = useState<number | any>(null);
  const toggleSubMenu = useCallback((id: number, hasSubMenu: boolean, event?: React.MouseEvent) => {
    if (hasSubMenu) {
      setMenuId(id);
      setActiveMenu(activeMenu === id ? null : id);

      const containerSelector = ".adminSidebar_wrap.maxadmin .sidebarmenu_list";
      const container = document.querySelector<HTMLUListElement>(containerSelector);
      if (!container) return;

      const updateLiTop = (li: HTMLLIElement) => {
        if (!li) return;
        const rect = li.getBoundingClientRect();
        // console.log(rect, "rect");
        li.style.setProperty("--li-top", `${rect.top}px`);
      };

      // If we already have the clicked element, update immediately
      if (event) {
        const li = (event.target as HTMLElement).closest("li");
        if (li) {
          requestAnimationFrame(() => updateLiTop(li));
        }
      }

      const onLiEvent = (e: Event) => {
        const target = e.target as HTMLElement;
        const li = target.closest("li");
        if (li && container.contains(li)) {
          requestAnimationFrame(() => updateLiTop(li));
        }
      };

      container.addEventListener("click", onLiEvent, true);
      return () => container.removeEventListener("click", onLiEvent, true);
    }
  }, [activeMenu]);

  const handleLogout = () => {
    logout();
  };
  const sidebarMenu = sidebarLink.filter((item: any) =>
    item.roles.includes(user !== null && user.role.title)
  );

  //sub menu active class
  useEffect(() => {
    const activeParent = sidebarLink.find((item) =>
      item.sublinks?.some((sub) => sub.link === currentPath)
    );
    if (activeParent) {
      setActiveMenu(activeParent.id);
    }
  }, [currentPath]);

  //991 side bar responsive
  useEffect(() => {
    if (window.innerWidth <= 991) {
      const sidebar = document.querySelector(".adminSidebar_wrap");
      const header = document.querySelector(".adminHeader_wrap");
      const adminbody = document.querySelector(".adminmain_wrap");
      const footer = document.querySelector(".adminFooter_wrap");

      sidebar?.classList.add("maxadmin");
      header?.classList.add("maxadmin");
      adminbody?.classList.add("maxadmin");
      footer?.classList.add("maxadmin");
    }
  }, [window.innerWidth]);



  const rafRef = useRef<number[]>([]);

  const subMenuToogleFunction = () => {
    const containerSelector = ".adminSidebar_wrap.maxadmin .sidebarmenu_list";
    const container = document.querySelector<HTMLUListElement>(containerSelector);
    if (!container) return;

    // Measure and update --li-top for a given li
    const updateLiTop = (li: HTMLLIElement) => {
      if (!li) return;
      if (li && menuId !== null) {
        const rect = li.getBoundingClientRect();
        li.style.setProperty("--li-top", `${rect.top}px`);
        setActiveMenu(activeMenu === menuId ? null : menuId);
      }
    };

    // Handle click or hover event
    const onLiEvent = (e: Event) => {
      console.log(e, "Event triggered");
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (e !== null && e !== undefined && e !== null && e !== undefined) {
        const li = target.closest("li");
        if (!li || !container.contains(li)) return;
        // Wait until DOM updates (important for first click)
        requestAnimationFrame(() => updateLiTop(li as HTMLLIElement));
      }
    };

    // Keep position updated when scrolling/resizing
    const onScrollOrResize = () => {
      const hovered = container.querySelector<HTMLLIElement>("li:hover");
      if (hovered) updateLiTop(hovered);
    };

    // Event listeners
    container.addEventListener("click", onLiEvent, true);
    // container.addEventListener("mouseenter", onLiEvent, true); // covers hover
    // window.addEventListener("scroll", onScrollOrResize, true);
    // window.addEventListener("resize", onScrollOrResize);

    // Cleanup  
    return () => {
      container.removeEventListener("click", onLiEvent, true);
      // container.removeEventListener("mouseenter", onLiEvent, true);
      // window.removeEventListener("scroll", onScrollOrResize, true);
      // window.removeEventListener("resize", onScrollOrResize);
    };
  }

  // useEffect(() => {
  //   if (menuId !== null) {
  //     subMenuToogleFunction();
  //   }
  // }, [activeMenu]);






  return (
    <div className="adminSidebar_wrap">
      <div className="top_wrap">
        <Link className="logo" href="#">
          <Image
            src={theme === "dark" ? whitelogoimg : darklogoimg}
            width={150}
            height={150}
            alt="logo"
          />
        </Link>
      </div>

      <div className='myprofilebutton'>
        <div className='imagewrap'>
          {/* <Image
            src={user?.image && user.image !== "" ? user.image : profileimg}
            className='img-fluid'
            width={100}
            height={100}
            alt='profile'
          /> */}
          <FallbackImage src={user?.image !== "" ? user?.image : profileimg} defaultSrc={profileimg} height={100} width={100} />
        </div>
        <div className='details'>
          <p className="role">{user?.role.title}</p>
          <p className="name !text-[14px]">{user?.first_name} {user?.last_name}</p>
        </div>
      </div>

      <ul className="sidebarmenu_list">
        {sidebarMenu.map((item) => {
          const hasSubMenu = !!item.sublinks?.length;
          const isActiveParent =
            currentPath === item.link ||
            (item.sublinks &&
              item.sublinks.some((sub) => sub.link === currentPath)) ||
            currentPath.includes(item.link);

          return (
            <li key={item.id} className={isActiveParent ? "active" : ""}>
              <Link
                href={hasSubMenu ? "#" : item.link ?? ""}
                className={`menu-item ${isActiveParent ? "active" : ""}`}
                onClick={(e) => {
                  if (item?.name === "Logout") {
                    handleLogout();
                  } else {
                    toggleSubMenu(item.id, hasSubMenu, e);
                  }
                  // if (!hasSubMenu && window.innerWidth <= 991) {
                  //   handleClose();
                  // }
                }}
              >
                <span style={{ width: "16px", display: "flex", justifyContent: "center" }}>
                  {/* <i className={item.icon}></i> */}
                  {item.icon}
                </span>
                <span className="mname"> {item.name} </span>
                {hasSubMenu && <span className="icon"> </span>}
              </Link>

              {hasSubMenu && activeMenu === item.id && item.sublinks && (
                <ul className="sub-menu">
                  {item.sublinks.map((sub) => {
                    const isActiveSub = currentPath === sub.link;
                    return (
                      <li key={sub.id} className={isActiveSub ? "active" : ""}>
                        <Link
                          href={sub.link}
                        // onClick={() => {
                        //   if (window.innerWidth <= 991) handleClose();
                        // }}
                        >
                          <span style={{ width: "16px", display: "flex", justifyContent: "center" }}>
                            {sub.icon}
                          </span>
                          {sub.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      {/* <ul className="sidebarmenu_list" style={{ padding: "5px 0" }}>
        <li>
          <Link className="menu-item" href="#" onClick={handleLogout}>
            <span>
              <i className="fa-solid fa-arrow-right-from-bracket"> </i>
            </span>
            <span className="mname"> Log Out </span>
          </Link>
        </li>
      </ul> */}

      <div
        style={{
          position: "absolute",
          bottom: "15px",
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <ThemeToggle />
      </div>
    </div>
  );
};

export default AdminSidebar;
