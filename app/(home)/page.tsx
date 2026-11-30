import { HomeView } from '@/components/home-view';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';

export default function HomePage() {
  return <HomeView lang={DEFAULT_LANGUAGE} />;
}
