// components/CommonComponent/CommonEditor/CommonEditor.tsx
'use client';

import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

// Dynamically import CKEditor React wrapper (only client-side)
const CKEditor = dynamic(
    () => import('@ckeditor/ckeditor5-react').then((mod) => mod.CKEditor),
    { ssr: false }
);

type CommonEditorProps = {
    value?: string;
    onChange?: (data: string) => void;
    placeholder?: string;
    className?: string;
    config?: Record<string, any>; // extra CKEditor config
};

export default function CommonEditor({
    value = '<p>Hello world! Start editing...</p>',
    onChange,
    placeholder = 'Start typing...',
    className = '',
    config = {},
}: CommonEditorProps) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        // Fallback for SSR (avoids hydration mismatch)
        return (
            <textarea
                disabled
                value="Loading editor..."
                className={`w-full h-40 p-2 border ${className}`}
            />
        );
    }

    return (
        <div className={className}>
            <CKEditor
                editor={ClassicEditor as any}
                data={value}
                onReady={(editor: any) => {
                    console.log('Editor is ready to use!', editor);
                }}
                onChange={(_event: any, editor: any) => {
                    const data = editor.getData();
                    if (onChange) onChange(data);
                }}
                config={{
                    placeholder,
                    toolbar: [
                        'undo', 'redo', '|',
                        'heading', '|',
                        'bold', 'italic', 'underline', 'strikethrough', '|',
                        'link', 'blockQuote', '|',
                        'insertTable', 'mediaEmbed', 'horizontalLine', '|',
                        'alignment',
                    ],
                    ...config, // merge user-provided config
                }}
            />
        </div>
    );
}
