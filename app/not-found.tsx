import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';

export default async function NotFound() {
  const t = await getTranslations('errors.notFound');
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h2 className="mb-4 text-2xl font-bold">{t('title')}</h2>
      <p className="mb-4">{t('description')}</p>
      {/* FORK (Know Your Synth, t-470): the app's button in place of a blue link. */}
      <Button asChild>
        <Link href="/">{t('returnHome')}</Link>
      </Button>
    </div>
  );
}
