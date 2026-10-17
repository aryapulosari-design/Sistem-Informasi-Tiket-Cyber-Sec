import type { NextConfig } from 'next';
import { validatePublicEnvironment } from './src/lib/config';
validatePublicEnvironment(process.env);
const config: NextConfig = {
  poweredByHeader: false,
  logging: { incomingRequests: false, browserToTerminal: false },
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
};
export default config;
