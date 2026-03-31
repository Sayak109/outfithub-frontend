"use client";
import React, { useState } from "react";

declare global {
    interface Window {
        Razorpay: any;
    }
}

const DemoPayment = () => {
    const [amount, setAmount] = useState("");
    const [orderId, setOrderId] = useState("");

    const loadRazorpay = (src: any) => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = src;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePay = async () => {
        const res = await loadRazorpay("https://checkout.razorpay.com/v1/checkout.js");

        if (!res) {
            alert("Razorpay SDK failed to load. Are you online?");
            return;
        }

        const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            amount: Number(amount) * 100,
            currency: "INR",
            name: "My Store",
            description: "Test Transaction",
            order_id: orderId,
            handler: function (response: any) {
                alert(`Payment successful!
                        Payment ID: ${response.razorpay_payment_id}
                        Order ID: ${response.razorpay_order_id}
                        Signature: ${response.razorpay_signature}`);
                console.log("Payment Success:", response);
            },
            prefill: {
                name: "Test User",
                email: "test@example.com",
                contact: "9999999999",
            },
            theme: {
                color: "#3399cc"//"#e6c3ba"
            },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
    };

    return (
        <div style={{ padding: 20 }}>
            <h1>Demo Razorpay Payment</h1>
            <input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ padding: "8px", marginRight: "10px" }}
            />
            <input
                type="text"
                placeholder="Enter Order ID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                style={{ padding: "8px", marginRight: "10px", width: "300px" }}
            />
            <button onClick={handlePay} style={{ padding: "8px 16px", background: "green", color: "#fff" }}>
                Pay
            </button>
        </div>
    );
};

export default DemoPayment;
