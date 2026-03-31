// app/not-found/layout.tsx
export default function NotFoundLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <head>
                <title>Page Not Found</title>
            </head>
            <body className="antialiased bg-white text-gray-900">
                {children}
            </body>
        </html>
    );
}
