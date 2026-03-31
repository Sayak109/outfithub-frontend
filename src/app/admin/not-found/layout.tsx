export default function AdminNotFoundLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <head>
                <title>Admin - 404 Not Found</title>
            </head>
            <body className="antialiased bg-gray-50">
                {children}
            </body>
        </html>
    );
}
