import { PREFIXED_LANGUAGES, type PrefixedLocale } from '@/lib/i18n';
import { serveLlmsFile } from '@/lib/llms';

export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LANGUAGES.map((lang) => ({ lang }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return serveLlmsFile('/llms-full.txt', lang as PrefixedLocale);
}
