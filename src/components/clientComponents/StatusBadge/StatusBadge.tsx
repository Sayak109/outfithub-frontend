import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';


export const StatusBadge: React.FC<{ status: string; paymentStatus?: string }> = ({ status, paymentStatus }) => {
    const getStatusConfig = () => {
        switch (status?.toLowerCase()) {
            case 'pending':
                return { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Clock };
            case 'confirmed':
                return { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: CheckCircle };
            case 'failed':
                return { color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle };
            default:
                return { color: 'bg-gray-100 text-gray-800 border-gray-200', icon: AlertCircle };
        }
    };



    const getPaymentConfig = () => {
        return paymentStatus === 'paid'
            ? { color: 'bg-green-100 text-green-800 border-green-200', text: 'Paid' }
            : { color: 'bg-orange-100 text-orange-800 border-orange-200', text: 'Pending Payment' };
    };

    const statusConfig = getStatusConfig();
    const paymentConfig = getPaymentConfig();
    const StatusIcon = statusConfig.icon;

    return (
        <div className="flex flex-wrap justify-center  gap-2">
            <span className={`inline-flex items-center gap-1.5 !px-[5px] !py-[2px] text-xs font-medium rounded-full border transition-all duration-200 hover:shadow-sm ${statusConfig.color}`}>
                <StatusIcon className="w-3 h-3" />
                {status?.charAt(0)?.toUpperCase() + status?.slice(1)}
            </span>
            {/* <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border transition-all duration-200 hover:shadow-sm ${paymentConfig.color}`}>
                    <CreditCard className="w-3 h-3" />
                    {paymentConfig.text}
                </span> */}
        </div>
    );
};