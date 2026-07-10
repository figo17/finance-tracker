import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development", // Matikan PWA saat coding lokal agar tidak mengganggu proses reload
});

const nextConfig: NextConfig = {
  // Jika kamu punya pengaturan Next.js lain, bisa ditaruh di dalam sini nanti
};

export default withPWA(nextConfig);