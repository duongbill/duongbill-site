/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOTE: 'output: export' đã được xóa vì project sử dụng:
  //   - /api/gallery  — đọc filesystem với Node.js fs
  //   - /api/contact  — gọi Telegram Bot API (POST route)
  // Những tính năng này yêu cầu môi trường server (Vercel, Node.js).
  // Deploy lên Vercel thông thường (không cần --output export).
  images: {
    unoptimized: true,
  },
  transpilePackages: ['three'],
};

export default nextConfig;
