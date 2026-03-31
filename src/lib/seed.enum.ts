const Role = {
    Admin: { id: 1, title: 'admin' },
    Operator: { id: 2, title: 'operator' },
    Seller: { id: 3, title: 'seller' },
    Buyer: { id: 4, title: 'buyer' },
} as const;
export const roleList = Object.values(Role);
export const roleColors: Record<string, string> = {
    admin: 'bg-[#EC3529] text-[#FEFEFE]',
    operator: 'bg-[#FFCE30] text-[#595008]',
    seller: 'bg-[#0082f5] text-[#FEFEFE]',
    buyer: 'bg-[#00F5A0] text-[#0C4128]',
};


const Approval = {
    Pending: { id: 1, title: 'pending', value: "Pending" },
    Approved: { id: 2, title: 'approved', value: "Approve" },
    Rejected: { id: 3, title: 'rejected', value: "Reject" },
} as const;
export const approvalStatusList = Object.values(Approval);
export const approvalColors: Record<string, string> = {
    pending: 'bg-[#FFCE30] text-[#595008]',
    approved: 'bg-[#00F5A0] text-[#0C4128]',
    rejected: 'bg-[#EC3529] text-[#FEFEFE]',
};


const Account = {
    Active: { id: 1, title: 'active', value: "Active" },
    Suspended: { id: 2, title: 'suspended', value: "Suspend" },
    Deactivated: { id: 3, title: 'deactivated', value: "Deactivate" },
    Reactivated: { id: 4, title: 'reactivated', value: "Reactivate" },
} as const;
export const accountStatusList = Object.values(Account);
export const accountColors: Record<string, string> = {
    active: 'bg-[#00F5A0] text-[#0C4128]',
    suspended: 'bg-[#EC3529] text-[#FEFEFE]',
    deactivated: 'bg-[#6e6e6e] text-[#FEFEFE]',
    reactivated: 'bg-[#0082f5] text-[#FEFEFE]',
};

const Payout = {
    "On hold": { id: 1, title: 'on-hold', value: "On Hold" },
    Paid: { id: 2, title: 'paid', value: "Paid" },
    Scheduled: { id: 3, title: 'scheduled', value: "Scheduled" },
} as const;
export const payoutStatusList = Object.values(Payout);
export const payoutColors: Record<string, string> = {
    "on-hold": 'bg-[#FFCE30] text-[#595008]',
    paid: 'bg-[#00F5A0] text-[#0C4128]',
    scheduled: 'bg-[#0082f5] text-[#FEFEFE]',
};



const Status = {
    Active: { id: 1, title: 'active' },
    Inactive: { id: 2, title: 'inactive' },
} as const;
export const statusList = Object.values(Status);
export const StatusColors: Record<string, string> = {
    active: 'bg-[#00F5A0] text-[#0C4128]',
    inactive: 'bg-[#EC3529] text-[#FEFEFE]',
};


const Discount = {
    Fixed: { value: "Fixed", title: 'fixed' },
    Percentage: { value: "Percentage", title: 'percentage' },
} as const;
export const discountList = Object.values(Discount);


const Fonts = {
    Inter: { id: "satoshi", title: "Satoshi" },
    Poppins: { id: "poppins", title: "Poppins" },
    Roboto: { id: "roboto", title: "Roboto" },
    Arial: { id: "open sans", title: "Open Sans" },
} as const;

export const FontsList = Object.values(Fonts);


export const OrderStatusColors: Record<string, string> = {
    pending: 'bg-[#ffd45fff] text-[#000000]',
    processing: 'bg-[#ffd45fff] text-[#000000]',
    confirmed: 'bg-[#ffd45fff] text-[#000000]',
    shipped: 'bg-[#ffd45fff] text-[#000000]',
    delivered: 'bg-[#00F5A0] text-[#000000]',
    cancelled: 'bg-[#e33636] text-[#ffffff]',
    failed: 'bg-[#e33636] text-[#ffffff]',
    refunded: 'bg-[#00F5A0] text-[#000000]',
    "on-hold": 'bg-[#ffd45fff] text-[#000000]',
    returned: 'bg-[#e33636] text-[#ffffff]',
    'return processing': 'bg-[#ffd45fff] text-[#000000]',
    'return pending': 'bg-[#ffd45fff] text-[#000000]',
    'return rejected': 'bg-[#e33636] text-[#ffffff]',
};

// success: '#00F5A0', // Lighter green for dark mode 
//     successBackground: 'rgba(52, 168, 83, 0.3)', 
//     error: '#e33636', // Slightly muted red 
//     errorBackground: 'rgba(253, 63, 63, 0.18)', 
//     warning: '#ffd45fff', // Toned-down gold 
//     warningBackground: 'rgba(227, 215, 54, 0.3)',

