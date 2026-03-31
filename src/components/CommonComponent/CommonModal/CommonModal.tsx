import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import clsx from "clsx";

interface CustomModalProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    className?: string;
    icon?: string;
    modalWidth?: string;
}

const CommonModal: React.FC<CustomModalProps> = ({ open, onClose, title, children, className = "", icon = "", modalWidth = "90%" }) => {
    // useEffect(() => {
    //     const handleEsc = (e: KeyboardEvent) => {
    //         if (e.key === "Escape") onClose();
    //     };
    //     if (open) document.addEventListener("keydown", handleEsc);
    //     return () => document.removeEventListener("keydown", handleEsc);
    // }, [open, onClose]);

    const scrollYRef = useRef<number>(0);
    const modalRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        // Prevent touch scrolling outside modal (useful for iOS)
        const handleTouchMove = (e: TouchEvent) => {
            if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
                e.preventDefault();
            }
        };

        if (open) {
            document.addEventListener("keydown", handleEsc);

            // save current scroll position
            scrollYRef.current = window.scrollY || window.pageYOffset || 0;

            // compensate for disappearing scrollbar (avoid layout shift)
            const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
            if (scrollBarWidth > 0) {
                document.body.style.paddingRight = `${scrollBarWidth}px`;
            }

            // lock the document by fixing body at the current scroll pos
            document.body.style.position = "fixed";
            document.body.style.top = `-${scrollYRef.current}px`;
            document.body.style.left = "0";
            document.body.style.right = "0";
            document.body.style.width = "100%";
            document.body.style.overflow = "hidden";

            // extra guard
            document.documentElement.style.overflow = "hidden";

            // prevent iOS rubber-band / touchmove outside modal
            document.addEventListener("touchmove", handleTouchMove, { passive: false });
        }

        return () => {
            document.removeEventListener("keydown", handleEsc);
            document.removeEventListener("touchmove", handleTouchMove as EventListener);

            // restore styles
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.width = "";
            document.body.style.overflow = "";
            document.documentElement.style.overflow = "";
            document.body.style.paddingRight = "";

            // restore scroll position
            window.scrollTo(0, scrollYRef.current || 0);
        };
    }, [open]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#A5A5A54D] backdrop-blur-sm transition-all"
            onClick={onClose}
        >
            <div
                className={clsx(
                    "relative  w-auto rounded-2xl shadow-xl !p-6 animate-fade-in-up cardbox",
                    className
                )}
                onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 cursor-pointer  hover:rotate-90  transition-all"
                >
                    <X className="w-6 h-6" />
                </button>
                {title && <h2 className="cardhead">{title} <i className={`${icon}`}></i></h2>}
                <div className="modal-content">{children}</div>
            </div>
        </div>
    );
};

export default CommonModal;
