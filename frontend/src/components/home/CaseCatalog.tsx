'use client';

import type { Case } from '@/lib/api';
import { PageIntro } from '@/components/ui/PageIntro';
import { useCopy } from '@/components/providers/HomepageProvider';
import { CaseGrid } from './CaseGrid';
import { CaseMockGrid } from './CaseMockGrid';

export function CaseCatalog({ records, showMocks = false }: { records: Case[]; showMocks?: boolean }) {
  const t = useCopy();
  return (
    <>
      <PageIntro
        eyebrow={t('cases.eyebrow')}
        title={t('catalog.cases_title')}
        description={t('catalog.cases_description')}
      />
      <section className="p-section">
        <div className="p-container">
          {showMocks && records.length === 0 ? <CaseMockGrid /> : <CaseGrid records={records} />}
        </div>
      </section>
    </>
  );
}
