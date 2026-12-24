import { cpus } from 'node:os';
import { isCI } from 'next/dist/server/ci-info';

// Shared by Next.js and wiki request throttling without loading Next.js plugins.
export const buildConcurrency = isCI ? cpus().length : cpus().length - 2;
