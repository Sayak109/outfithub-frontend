import toast from "react-hot-toast";

export const toastStyles = {
  success: {
    style: {
      border: '1px solid #16a34a',
      padding: '16px',
      color: '#166534',
      background: '#dcfce7',
    },
    iconTheme: {
      primary: '#16a34a',
      secondary: '#f0fdf4',
    },
  },
  error: {
    style: {
      border: '1px solid #dc2626',
      padding: '16px',
      color: '#7f1d1d',
      background: '#fee2e2',
    },
    iconTheme: {
      primary: '#dc2626',
      secondary: '#fef2f2',
    },
  },
  warning: {
    style: {
      border: '1px solid #f59e42',
      padding: '16px',
      color: '#78350f',
      background: '#fef3c7',
    },
    iconTheme: {
      primary: '#f59e42',
      secondary: '#fffbeb',
    },
  },
  info: {
    style: {
      border: '1px solid #2563eb',
      padding: '16px',
      color: '#1e3a8a',
      background: '#dbeafe',
    },
    iconTheme: {
      primary: '#2563eb',
      secondary: '#eff6ff',
    },
  },
};


export const _SUCCESS = (msg: string) => toast.success(msg, toastStyles.success);
export const _ERROR = (msg: string) => toast.error(msg, toastStyles.error);
export const _WARNING = (msg: string) => toast(msg, toastStyles.warning);
export const _INFO = (msg: string) => toast(msg, toastStyles.info);