import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["prs.altisinfonet.in", "192.168.1.101", "www.yumdut.com"], // fallback if needed 
  },
  reactStrictMode: false,
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'yumdut.com',
          },
        ],
        destination: 'https://www.yumdut.com/:path*',
        permanent: true, // 301 Redirect 
      },
    ];
  },
};

export default nextConfig;  
