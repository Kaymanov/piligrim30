'use client';

import { useState } from 'react';
import { useCopy } from '@/components/providers/HomepageProvider';
import { Dialog } from '@/components/ui/Dialog';
import { LegalIcon } from '@/components/ui/LegalIcon';

// Design fixtures only. Never insert these into the editorial API or database.
const examples = [
  {
    id: 'loans', title: 'Кредиты и микрозаймы', amount: '1 240 000 ₽', duration: '7 месяцев',
    situation: 'Платежи по нескольким займам стали непосильными после снижения дохода.',
    work: 'Разобраны обязательства, подготовлены документы, проведено сопровождение процедуры.',
  },
  {
    id: 'cards', title: 'Долги по кредитным картам', amount: '860 000 ₽', duration: '8 месяцев',
    situation: 'Проценты и просрочки по кредитным картам увеличивали общую задолженность.',
    work: 'Собраны сведения о задолженности, подготовлено заявление, организовано сопровождение дела.',
  },
  {
    id: 'creditors', title: 'Несколько кредиторов', amount: '2 180 000 ₽', duration: '9 месяцев',
    situation: 'Обязательства перед несколькими банками и микрофинансовыми организациями.',
    work: 'Проверен состав обязательств, подготовлен комплект документов, проведено сопровождение дела.',
  },
];

export function CaseMockGrid({ query = '' }: { query?: string }) {
  const t = useCopy();
  const [selected, setSelected] = useState<typeof examples[number] | null>(null);
  return (
    <div className="p-case-mocks">
      <p className="p-case-demo-note">{t('cases.demo_notice')}</p>
      <div className="p-case-mock-grid">
        {examples.filter(item => `${item.title} ${item.situation} ${item.amount} ${item.duration}`.toLocaleLowerCase('ru-RU').includes(query.trim().toLocaleLowerCase('ru-RU'))).map(item => (
          <article className="p-case-mock-card" key={item.id}>
            <header className="p-case-mock-status"><span className="p-case-completed"><LegalIcon name="memo-check-circle" size={18} />{t('cases.completed')}</span><span className="p-case-demo-badge">{t('cases.demo_badge')}</span></header>
            <h3>{item.title}</h3>
            <p className="p-case-mock-situation">{item.situation}</p>
            <dl className="p-case-mock-metrics"><div><dt>{t('cases.debt')}</dt><dd className="p-case-mock-amount">{item.amount}</dd></div><div className="p-case-mock-duration"><dt>{t('cases.duration')}</dt><dd>{item.duration}</dd></div></dl>
            <div className="p-case-mock-result p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-list-shield" size={24} /></span><div><span>{t('cases.result')}</span><strong>{t('cases.outcome')}</strong></div></div>
            <button type="button" className="p-button p-button-outline" onClick={() => setSelected(item)} aria-label={`${t('cases.details')}: ${item.title}`}>{t('cases.details')}<span aria-hidden="true">↗</span></button>
          </article>
        ))}
      </div>
      {!examples.some(item => `${item.title} ${item.situation} ${item.amount} ${item.duration}`.toLocaleLowerCase('ru-RU').includes(query.trim().toLocaleLowerCase('ru-RU'))) && <p className="p-empty" role="status">{t('catalog.no_results')}</p>}
      <Dialog open={selected !== null} onClose={() => setSelected(null)} title={selected?.title || t('cases.demo_badge')} className="p-case-demo-dialog">
        {selected && <><p className="p-case-demo-note">{t('cases.demo_notice')}</p><dl className="p-case-mock-metrics"><div><dt>{t('cases.debt')}</dt><dd className="p-case-mock-amount">{selected.amount}</dd></div><div className="p-case-mock-duration"><dt>{t('cases.duration')}</dt><dd>{selected.duration}</dd></div></dl><h3>{t('cases.situation')}</h3><p>{selected.situation}</p><h3>{t('cases.work')}</h3><p>{selected.work}</p><h3>{t('cases.result')}</h3><p>{t('cases.outcome')}</p></>}
      </Dialog>
    </div>
  );
}
