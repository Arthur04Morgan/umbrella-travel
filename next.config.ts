import os from 'node:os'
import type { NextConfig } from 'next'

function getLocalDevOrigins(): string[] {
  const origins = new Set<string>(['localhost', '127.0.0.1'])
  const interfaces = os.networkInterfaces()
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal) {
        origins.add(entry.address)
      }
    }
  }
  return Array.from(origins)
}

const nextConfig: NextConfig = {
  agentRules: false,
  allowedDevOrigins: getLocalDevOrigins(),
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['@libsql/client'],
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  },
}

export default nextConfig
