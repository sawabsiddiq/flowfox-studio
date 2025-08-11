
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // serverExternalPackages: ['@genkit-ai/core', 'genkit'],
  experimental: {
    // outputFileTracingIncludes: {
    //   '/': ['./src/ai/**/*'],
    // },
  },
  allowedDevOrigins: [
    'https://*.cluster-c23mj7ubf5fxwq6nrbev4ugaxa.cloudworkstations.dev'
  ]
};

export default nextConfig;
