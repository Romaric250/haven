/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'utfs.io' },
      { protocol: 'https', hostname: '*.ufs.sh', pathname: '/**' },
      { protocol: 'https', hostname: 'g9kbtbs1bu.ufs.sh', pathname: '/**' },
    ],
  },
}

module.exports = nextConfig
