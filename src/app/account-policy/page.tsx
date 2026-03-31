'use client'
import { get, post } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useEffect, useState } from 'react'
import parse from 'html-react-parser';
import { Download, Trash } from 'lucide-react';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { encryptData } from '@/lib/common';
import { useRouter } from 'next/navigation';

const AccountPolicy = () => {
    const [description, setDescription] = useState("");
    const [showDeleteAccModal, setShowDeleteAccModal] = useState(false);
    const [showDownlaodDataModal, setShowDownlaodDataModal] = useState(false);
    const [otpSend, setOTPSend] = useState<boolean>(false);
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timeLeft, setTimeLeft] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [otpTimerTrigger, setOtpTimerTrigger] = useState(0);
    const [checkbox, setCheckbox] = useState(false);
    const [errors, setErrors] = useState<any>({
        email: '',
        OTP: ''
    });
    const [form, setForm] = useState<any>({
        email: '',
        OTP: ''
    });
    const router = useRouter()
    const getPageDetailsBySlug = async () => {
        try {
            const res = await get(`/page/account-data-policy`);
            if (res?.data?.success) {
                setDescription(res?.data?.data?.description);
            }
        } catch (error: any) {
            console.log(error)
            _ERROR(error?.response?.data?.message)
        }
    };

    useEffect(() => {
        getPageDetailsBySlug();
    }, []);

    const validateStep = () => {
        let valid = true;
        const newErrors: Record<string, string> = {};

        const requiredFields: (any)[] = [
            'email',
        ];

        for (const field of requiredFields) {
            const value = form[field];

            if (!value || value.trim?.() === '') {
                newErrors[field] = 'This field is required.';
                valid = false;
            } else {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (value && !emailRegex.test(value)) {
                    newErrors[field] = 'Please enter a valid email address.';
                    valid = false;
                };
            }
        }
        setErrors(newErrors);
        return valid;
    };


    useEffect(() => {
        setTimeLeft(60);
        setCanResend(false);

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setCanResend(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [otpTimerTrigger]);

    const sendOTP = async () => {
        try {
            if (!validateStep()) {
                return;
            };
            setOTPSend(true);
            setOtpTimerTrigger((prev) => prev + 1);
            const paylaod = { "credential": form?.email, "is_email": true }
            const send = await post("/otp/send", paylaod)
            _SUCCESS(`Verify the OTP sent to ${form?.email}.`)
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || `Error sending OTP to ${form?.email}.`);
        }
    }

    const deleteAccount = async () => {
        try {
            if (!validateStep()) return;
            if (otp.some((digit) => digit === '')) {
                setErrors((prev: any) => ({ ...prev, otp: 'Please enter the complete OTP' }));
                return;
            }
            const otpNumber = parseInt(otp.join('') || "0");
            const paylaod = {
                data: {
                    "email": form?.email,
                    "OTP": otpNumber
                }
            }
            const encryptedPayload = { data: encryptData(paylaod) }
            const delAcc = await post("/account/delete", encryptedPayload)
            handleCloseModal()
            router.push("/")
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Failed to delete account.');
        }
    }

    const VerifyOtp = async () => {
        try {
            if (!validateStep()) return;
            if (otp.some((digit) => digit === '')) {
                setErrors((prev: any) => ({ ...prev, otp: 'Please enter the complete OTP' }));
                return;
            }
            const otpNumber = parseInt(otp.join('') || "0");
            const paylaod = { data: { "email": form?.email, "OTP": otpNumber } }
            const encryptedPayload = { data: encryptData(paylaod) }
            const verify = await post("/account/download-request", encryptedPayload)
            handleCloseModal()
            _SUCCESS(verify.data.message || "Request send of downlaod data.")
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Failed to send data request.');
            if (err?.response?.data?.exists) {
                handleCloseModal()
            }
        }
    }


    const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        setErrors((prev: any) => ({ ...prev, otp: '' }));
        const value = e.target.value;

        if (value.length > 1) {
            const digits = value.replace(/\D/g, '').split('').slice(0, 6);
            const newOtp = [...otp];

            digits.forEach((digit, i) => {
                if (index + i < otp.length) {
                    newOtp[index + i] = digit;
                }
            });

            setOtp(newOtp);

            const nextInput = document.getElementById(`otp-input-${Math.min(index + digits.length, otp.length - 1)}`);
            if (nextInput) nextInput.focus();
            return;
        }

        if (/^\d$/.test(value) || value === '') {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            if (value && index < otp.length - 1) {
                const nextInput = document.getElementById(`otp-input-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace') {
            if (otp[index]) {
                const newOtp = [...otp];
                newOtp[index] = '';
                setOtp(newOtp);
            } else if (index > 0) {
                const prevInput = document.getElementById(`otp-input-${index - 1}`);
                if (prevInput) prevInput.focus();

                const newOtp = [...otp];
                newOtp[index - 1] = '';
                setOtp(newOtp);
            }
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, index: number) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").trim();

        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        for (let i = 0; i < pastedData.length && index + i < otp.length; i++) {
            newOtp[index + i] = pastedData[i];
        }
        setOtp(newOtp);

        const nextIndex = index + pastedData.length;
        if (nextIndex < otp.length) {
            const nextInput = document.getElementById(`otp-input-${nextIndex}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleCloseModal = () => {
        setShowDeleteAccModal(false)
        setShowDownlaodDataModal(false)
        setOTPSend(false)
        setOtpTimerTrigger(0);
        setCheckbox(false)
        setForm({
            email: '',
            OTP: ''
        })
        setOtp(['', '', '', '', '', '']);
    }

    return (
        <div className="rounded-lg common_bg_color ">
            <div className="container !mx-auto !p-4">
                <div className=" !mb-8">
                    <span className="heading font-bold !mb-2">Account Data Policy</span>
                    <div className='border border-b !mb-2'></div>
                </div>
                <article className="common_text_color">
                    {parse(description)}
                </article>
                <div className="flex justify-center lg:justify-end !mt-3 lg:!mt-4 gap-3">
                    <button
                        onClick={() => setShowDeleteAccModal(true)}
                        className="!px-5 !py-2 bg-[var(--sk-primary-color)] text-white rounded-lg transition-all duration-200 
                        flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                    >
                        <Trash className="h-4 w-4" />
                        Delete Account
                    </button>
                    <button
                        onClick={() => setShowDownlaodDataModal(true)}
                        className="!px-5 !py-2 bg-[var(--sk-primary-color)] text-white rounded-lg transition-all duration-200 
                        flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                    >
                        <Download className="h-4 w-4" />
                        Download Data
                    </button>
                </div>

                {showDeleteAccModal && (
                    <CommonModal
                        open={showDeleteAccModal}
                        onClose={handleCloseModal}
                        title={otpSend ? "Enter OTP" : "Enter your email address"}
                        className="!w-[95%] max-w-[550px]"
                    >
                        {
                            otpSend
                                ? <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        deleteAccount();
                                    }}
                                    className="otp_form"
                                >
                                    <div className="text-center">
                                        <p className="text-base !mb-4 text-black">
                                            Are you sure you want to delete the account linked to yumdut.com?
                                        </p>
                                        <p className='!text-sm !mb-4 text-black'>{`Enter OTP sent on: ${form?.email}.`}</p>
                                        <div className="otp_input_container flex justify-center gap-2">
                                            {otp.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    type="tel"
                                                    maxLength={1}
                                                    value={digit}
                                                    onChange={(e) => handleOTPChange(e, index)}
                                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                                    onPaste={(e) => handlePaste(e, index)}
                                                    id={`otp-input-${index}`}
                                                    className="otp_input common_border rounded-md"
                                                    style={{
                                                        width: "40px",
                                                        height: "40px",
                                                        textAlign: "center",
                                                        fontSize: "20px",
                                                    }}
                                                />
                                            ))}
                                        </div>
                                        {errors.otp && <p className="error !mt-1">{errors.otp}</p>}

                                        <label className="flex items-center gap-2 !m-5 text-base cursor-pointer text-black">
                                            <input
                                                type="checkbox"
                                                name="anonymous"
                                                checked={checkbox}
                                                onChange={(e) => setCheckbox(e.target.checked)}
                                                className="cursor-pointer"
                                            />
                                            {"I understand that I won’t be able to recover my account."}
                                        </label>
                                    </div>
                                    <div className="flex justify-center !my-3 gap-3">
                                        {!canResend ? (
                                            <button type="submit"
                                                className={`btn common_btn ${!checkbox ? 'opacity-50 !cursor-not-allowed' : ''}`}
                                                disabled={!checkbox}
                                            >
                                                Verify (00:{timeLeft})
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn common_btn"
                                                onClick={async () => {
                                                    await sendOTP();
                                                    setOtp(Array.from({ length: 6 }, () => ""));
                                                }}
                                            >
                                                Resend OTP
                                            </button>
                                        )}
                                    </div>
                                </form> :
                                <div className="form_group">
                                    <div>
                                        <CommonInput
                                            label="Email Address"
                                            value={form.email}
                                            onChange={(e) => {
                                                setForm((f: any) => ({ ...f, email: e.target.value }));
                                            }}
                                            name="email"
                                            type="text"
                                            error={errors.email}
                                            errorMessage={errors.email}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-4">
                                        <div className="flex justify-center gap-2 pt-4!">
                                            <button
                                                className="common_btn2 !py-[2px]"
                                                onClick={sendOTP}
                                            >
                                                Send OTP
                                            </button>
                                        </div>
                                    </div>
                                </div>
                        }
                    </CommonModal>
                )}

                {showDownlaodDataModal && (
                    <CommonModal
                        open={showDownlaodDataModal}
                        onClose={handleCloseModal}
                        title={otpSend ? "Enter OTP" : "Enter your email address"}
                        className="!w-[95%] max-w-[550px]"
                    >
                        {
                            otpSend
                                ? <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        VerifyOtp();
                                    }}
                                    className="otp_form"
                                >
                                    <div className="text-center">
                                        <p className='!text-sm !mb-4 text-black'>{`Enter OTP sent on: ${form?.email}.`}</p>
                                        <div className="otp_input_container flex justify-center gap-2">
                                            {otp.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    type="tel"
                                                    maxLength={1}
                                                    value={digit}
                                                    onChange={(e) => handleOTPChange(e, index)}
                                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                                    onPaste={(e) => handlePaste(e, index)}
                                                    id={`otp-input-${index}`}
                                                    className="otp_input common_border rounded-md"
                                                    style={{
                                                        width: "40px",
                                                        height: "40px",
                                                        textAlign: "center",
                                                        fontSize: "20px",
                                                    }}
                                                />
                                            ))}
                                        </div>
                                        {errors.otp && <p className="error !mt-1">{errors.otp}</p>}
                                    </div>
                                    <div className="flex justify-center !my-3 gap-3">
                                        {!canResend ? (
                                            <button type="submit"
                                                className={`btn common_btn`}
                                            >
                                                Verify (00:{timeLeft})
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn common_btn"
                                                onClick={async () => {
                                                    await sendOTP();
                                                    setOtp(Array.from({ length: 6 }, () => ""));
                                                }}
                                            >
                                                Resend OTP
                                            </button>
                                        )}
                                    </div>
                                </form> :
                                <div className="form_group">
                                    <div>
                                        <CommonInput
                                            label="Email Address"
                                            value={form.email}
                                            onChange={(e) => {
                                                setForm((f: any) => ({ ...f, email: e.target.value }));
                                            }}
                                            name="email"
                                            type="text"
                                            error={errors.email}
                                            errorMessage={errors.email}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-4">
                                        <div className="flex justify-center gap-2 pt-4!">
                                            <button
                                                className="common_btn2 !py-[2px]"
                                                onClick={sendOTP}
                                            >
                                                Send OTP
                                            </button>
                                        </div>
                                    </div>
                                </div>
                        }
                    </CommonModal>
                )}
            </div>
        </div>
    )
}

export default AccountPolicy