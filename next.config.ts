import type { NextConfig } from 'next';
import { validatePublicEnvironment } from './src/lib/config';
validatePublicEnvironment(process.env);
const config: NextConfig = { poweredByHeader: false, experimental: { serverActions: { bodySizeLimit: '6mb' } } };
export default config;
