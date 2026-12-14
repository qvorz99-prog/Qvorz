/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel functions accept at most ~4.5 MB per request, so photos are limited accordingly
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};
export default nextConfig;
