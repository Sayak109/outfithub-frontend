'use client';
import React, { use, useEffect, useState } from 'react'
import AdminSidebar from './AdminSidebar'
import profileimg from "../../../assets/images/profile.jpg";
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/contexts/AdminAuthContext';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import hamburger_light from "../../../assets/images/Icon/hanburger_light.png"
import hamburger_dark from "../../../assets/images/Icon/hamburger_dark.png"
import { useThemeContext } from '../ThemeContext';
import { Bell } from 'lucide-react';




const AdminHeader = () => {
  const { theme } = useThemeContext();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  //Toggle click class add
  const [isMax, setIsMax] = useState(false);
  const handleToggle = () => {
    const sidebar = document.querySelector('.adminSidebar_wrap');
    const header = document.querySelector('.adminHeader_wrap');
    const adminbody = document.querySelector('.adminmain_wrap');
    const footer = document.querySelector('.adminFooter_wrap');

    setIsMax((prev) => !prev);
    [sidebar, header, footer, adminbody].forEach((el) => {
      if (el) {
        el.classList.toggle('maxadmin');
      }
    });
  };

  useEffect(() => {
    const adminWrap = document.querySelector(".adminmain_wrap");

    if (!adminWrap) return;

    if (theme === "dark" && pathname === "/admin/dashboard") {
      adminWrap.classList.add("dashboard-dark-bg");
    } else {
      adminWrap.classList.remove("dashboard-dark-bg");
    }
  }, [theme, pathname]);




  ///header sticky
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const scrollContainer = document.querySelector(".adminmain_wrap");

    if (!scrollContainer) return;

    const handleScroll = () => {
      setIsSticky(scrollContainer.scrollTop > 100);
    };

    scrollContainer.addEventListener("scroll", handleScroll);

    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, []);


  const { user, logout } = useAuth();

  console.log(user, "userAdminHeader")

  useEffect(() => {
    if (user && (user.role.title === "admin" || user.role.title === "operator")) {
      if (pathname === "/admin") {
        router?.push('/admin/dashboard');
        // router?.back();
      }
    }
    else if (user && (user.role.title !== "admin" && user.role.title !== "operator")) {
      router?.push('/');
      // router?.back();
    }
  }, [user, router])


  if (!user) return null;


  const handleLogout = () => {
    logout();
  };


  // useEffect(() => {
  //   if (pathname) {
  //     const adminWrap = document.querySelector(".adminmain_wrap");
  //     if (adminWrap) {
  //       adminWrap.scrollTop = 0;
  //     }
  //   }
  // }, [])



  // Breadcrumb
  // split path and remove empty values
  const pathSegments = pathname.split("/").filter((seg) => seg);
  console.log(pathSegments, 'pathSegments')
  // remove "admin" prefix if you don’t want it in breadcrumbs
  const filteredSegments =
    pathSegments[0] === "admin" ? pathSegments.slice(1) : pathSegments;

  // Flatten links + sublinks into one array for easy lookup

  // ❌ Pages that should never be clickable
  const noLinkSegments = ["settings", "notification"];

  return (
    <>
      <div
        className={`adminHeader_wrap ${isSticky ? "sticky" : ""} ${isMax ? "maxadmin" : ""}`}>
        <div className="flex justify-start items-end gap-3">
          <button className='sidebarTrigger_btn' onClick={handleToggle}>
            {/* <i className="fa-solid fa-bars"></i> */}
            {/* <i className="fa-solid fa-align-left"></i> */}
            {
              theme === "dark" ?
                <Image src={hamburger_dark} className='h-[30px] !w-[25px]' width={200} height={100} alt='profile' />
                :
                <Image src={hamburger_light} className='h-[30px] !w-[25px]' width={200} height={100} alt='profile' />
            }
          </button>

          {/* Breadcrumb-----> Start */}
          <ol className="flex space-x-2 !mb-1">
            {filteredSegments.map((segment, idx) => {
              const href = "/" + pathSegments.slice(0, idx + 2).join("/");
              // console.log(href, "segment");
              let label = segment
                .replace(/-/g, " ")
                .replace(/\b\w/g, (char) => char.toUpperCase());

              // 🔹 Special handling for create-product
              if (segment === "create-product") {
                const prev = pathSegments[idx - 1];
                if (prev === "product") {
                  label = "Create Product";
                }
                return;
              }
              console.log(pathSegments[Number(pathSegments?.length - 2)], "segment3e");
              console.log(idx, "segment3e");

              // 🔹 Seller routes
              if (pathSegments[idx - 1] === "seller") {
                label = segment === "new" ? "Create Seller" : "Edit Seller";
              }

              // 🔹 Buyer routes
              if (pathSegments[idx - 1] === "buyer") {
                label = segment === "new" ? "Create Buyer" : "Edit Buyer";
              }

              // 🔹 Operator routes
              if (pathSegments[idx - 1] === "operator") {
                label = segment === "new" ? "Create Operator" : "Edit Operator";
              }

              // 🔹 Orders routes
              if (pathSegments[idx - 1] === "orders") {
                // if just /admin/orders/:id
                label = `Order #${segment}`;
              }

              // If /admin/orders/:id/:something → force "Order Details"
              if (pathSegments.includes("orders") && pathSegments.indexOf("orders") + 2 === idx + 1) {
                label = "Order Details";
              }

              const isLast = idx === filteredSegments.length - 1;
              const isNoLink = noLinkSegments.includes(segment);

              return (
                <li key={href} className="flex items-center">
                  {!isLast && !isNoLink ? (
                    <Link
                      href={href}
                      className={theme === "dark" ? "!text-gray-400" : "!text-gray-400"}
                    >
                      {label}
                    </Link>
                  ) : (
                    <span className={isLast ? "common_text_color" : ""}>{label}</span>
                  )}
                  {!isLast && <span className="mx-2">&nbsp;/&nbsp;</span>}
                </li>
              );
            })}
          </ol>


          {/* Breadcrumb-----> End */}
        </div>


        <div className='rightwrap'>
          {/* <ThemeToggle /> */}
          <button className='notification_btn btn' onClick={() => router?.push('/admin/notification')}>
            <Bell />
            <span className='dot'></span>
          </button>
          <div className='myprofilebutton'>
            <div className='imagewrap'>
              {/* <Image src={user?.image !== "" ? user?.image : profileimg} className='img-fluid' width={100} height={100} alt='profile' /> */}
              <FallbackImage src={user?.image !== "" ? user?.image : profileimg} defaultSrc={profileimg} height={100} width={100} />
            </div>
            {/* <div className='details'>
              <p className="role">{user.role.title}</p>
              <h6 className="name">{user.first_name} {user.last_name}</h6>
            </div> */}
            <div className='profiledrop_box shadow-lg !common_border'>
              <ul>
                <li><Link href={"/admin/profile"}><i className="fa-regular fa-user"></i>My Profile</Link></li>
                <li><Link href={"#"} onClick={handleLogout}><i className="fa-solid fa-arrow-right-from-bracket"></i>Log Out</Link></li>
              </ul>
            </div>
          </div>

        </div>
      </div>
      <AdminSidebar />

    </>
  )
}

export default AdminHeader