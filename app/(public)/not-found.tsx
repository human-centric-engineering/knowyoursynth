import { getTranslations } from 'next-intl/server';

import { NothingHere } from '@/components/app/shell/nothing-here';

/** A public page that is not there, inside the site's header and footer: a databank row, a profile, a lesson. */
export default async function PublicNotFound() {
  const t = await getTranslations('errors.notFound');
  return (
    <NothingHere title={t('title')} href="/" action={t('returnHome')}>
      {t('description')}
    </NothingHere>
  );
}
