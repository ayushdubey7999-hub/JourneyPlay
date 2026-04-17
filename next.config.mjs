/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
  serverExternalPackages: ["mongodb-memory-server", "mongodb-memory-server-core"]
};

export default nextConfig;