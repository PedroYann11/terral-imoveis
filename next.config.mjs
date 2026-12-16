/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A demonstração não tem banco: as fotos são arquivos servidos de /public.
  images: { unoptimized: true },
}

export default nextConfig
