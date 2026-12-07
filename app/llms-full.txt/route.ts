import { serveLlmsFile } from '@/lib/llms';

export const revalidate = false;

// English; the other languages are under `/<lang>/llms-full.txt`
export async function GET() {
  return serveLlmsFile('/llms-full.txt', 'en');
}
