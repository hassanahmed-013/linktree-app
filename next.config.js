const path = require('path');
const os = require('os');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },
  webpack: (config, { dev }) => {
    // OneDrive sync can corrupt webpack's disk cache and cause 404s on /_next/static/*
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;
