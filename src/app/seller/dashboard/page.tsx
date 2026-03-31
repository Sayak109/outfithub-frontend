import ClientLayout from '@/components/clientComponents/Layout/page'
import ValidSellerGuard from '@/components/clientComponents/ValidSellerGuard'
import React from 'react'




const SellerDashBoardPage = () => {
    return (
        <ClientLayout>
            <ValidSellerGuard>
                <SellerDashBoard />
            </ValidSellerGuard>
        </ClientLayout>
    )
}
export default SellerDashBoardPage


const SellerDashBoard = () => {
    return (
        <div className='!px-2'>
            <div className="cardbody_wrap">
                <div className="cardbox">
                    <div className="text-center" style={{ height: "70vh", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                        <h1 className="text-4xl sm:text-6xl font-bold mb-6">🚧 Dashboard page Coming Soon</h1>
                        <p className="text-lg sm:text-xl mb-8">{`We're working hard to bring something amazing. Stay tuned!`}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

