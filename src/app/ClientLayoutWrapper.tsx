// src/app/ClientLayoutWrapper.tsx
"use client";

import { ThemeProvider } from "@/components/adminComponents/ThemeContext";
import { AuthProvider } from "@/contexts/AdminAuthContext";
import { ClientAuthProvider } from "@/contexts/ClientAuthContext";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Loader from "@/components/adminComponents/Loader";
import AdminHeader from "@/components/adminComponents/dashboardComponent/AdminHeader";
import AdminFooter from "@/components/adminComponents/dashboardComponent/AdminFooter";
import ClientHeader from "@/components/clientComponents/ClientHeader/ClientHeader";
import ClientFooter from "@/components/clientComponents/ClientFooter/ClientFooter";

export default function ClientLayoutWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathName = usePathname();

    if (
        ["/admin/login", "/admin/register", "/admin/forgot-password"].some((path) =>
            pathName?.includes(path)
        )
    ) {
        return (
            <AuthProvider>
                <ThemeProvider>{children}</ThemeProvider>
            </AuthProvider>
        );
    }

    if (pathName?.includes("/admin")) {
        return (
            <AuthProvider>
                <Suspense fallback={<Loader />}>
                    <ThemeProvider>
                        <AdminHeader />
                        <div className="adminmain_wrap">{children}</div>
                        <AdminFooter />
                    </ThemeProvider>
                </Suspense>
            </AuthProvider>
        );
    }

    if (
        ["/sign-in", "/sign-up", "/forgot-password"].some((path) =>
            pathName?.includes(path)
        )
    ) {
        return (
            <ClientAuthProvider>
                <Suspense fallback={<Loader />}>
                    <ThemeProvider>{children}</ThemeProvider>
                </Suspense>
            </ClientAuthProvider>
        );
    }

    return (
        <ClientAuthProvider>
            <Suspense fallback={<Loader />}>
                <ThemeProvider>
                    <ClientHeader />
                    <div className="Clientbody_wrap">{children}</div>
                    <ClientFooter />
                </ThemeProvider>
            </Suspense>
        </ClientAuthProvider>
    );
}
