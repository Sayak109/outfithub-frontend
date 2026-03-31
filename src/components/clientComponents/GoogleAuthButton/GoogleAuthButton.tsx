import Image from 'next/image'
import React from 'react';
import googleIcon from "../../../assets/images/google-icon.png";


interface btnProps {
    onClick: () => void;
}

const GoogleAuthButton = ({ onClick }: btnProps) => {
    return (

        <button
            type="submit"
            className="btn common_border rounded-full !py-2  !w-full"
            onClick={onClick}
            style={{height: "42px", minHeight: "42px", padding: "5px 18px"}}
        >
            <Image src={googleIcon} width={100} height={100} alt="Google Icon" className="!w-[20px] !h-[20px]" />
            Continue with Google
        </button>

    )
}

export default GoogleAuthButton