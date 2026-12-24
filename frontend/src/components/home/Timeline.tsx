'use client';

import Image from 'next/image';
import { useState } from 'react';
import { mediaUrl } from '@/lib/api';
import type { HomeSection } from '@/lib/homepage';
import { useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { Action } from './Action';

// The existing CMS icons identify the original steps even after reordering.
const defaultPhotos: Record<string, string> = {
  'messages-text': '01',
  'memo-search': '02',
  'law-svgrepo-com': '03',
  document: '04',
  'memo-list-dollar': '05',
  bank: '06',
  'users-group-simple-alt': '07',
  'memo-list-shield': '08',
};

function StepArrow({ back = false }: { back?: boolean }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={back ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} />
  </svg>;
}

export function Timeline({ s }: { s: HomeSection }) {
  const t = useCopy();
  const [selected, select] = useState(0);
  const count = s.items.length;
  if (!count) return null;
  const index = Math.min(selected, count - 1);
  const number = (i: number) => String(i + 1).padStart(2, '0');

  return (
    <section id={s.key} className="p-section p-workflow">
      <div className="p-container">
        <header className="p-section-heading"><div>
          <p className="p-section-eyebrow">{t('timeline.eyebrow')}</p>
          <h2>{s.title}</h2>
          {s.subtitle && <p>{s.subtitle}</p>}
        </div></header>
        <div className="p-workflow-grid">
          <ol className="p-timeline" aria-label="Этапы работы">
            {s.items.map((step, i) => (
              <li key={i}>
                <button type="button" aria-pressed={i === index} onClick={() => select(i)}>
                  <span>{number(i)}</span>
                  <span>{step.title}</span>
                  {step.duration_label && <small>{step.duration_label}</small>}
                </button>
              </li>
            ))}
          </ol>
          <select aria-label="Выберите этап работы" value={index} onChange={event => select(Number(event.target.value))}>
            {s.items.map((step, i) => <option key={i} value={i}>{number(i)} · {step.title}</option>)}
          </select>
          <article className="p-workflow-panel">
            <div aria-live="polite" aria-atomic="true">
              {s.items.map((step, i) => {
                const photo = mediaUrl(step.image) || `/images/timeline/${defaultPhotos[step.icon] || '01'}.webp`;
                return (
                  <div key={i} hidden={i !== index}>
                    {i === index && <Image src={photo} alt={step.image_alt || ''} width={764} height={252}
                      style={{ objectPosition: step.image_position || 'center' }} />}
                    <div className="p-workflow-info">
                      <div className="p-workflow-meta">
                        <span>Этап {i + 1} из {count}</span>
                        {step.duration_label && <span><LegalIcon name="clock" size={18} />{step.duration_label}</span>}
                      </div>
                      <h3>{step.title}</h3>
                      <p>{step.text || step.details}</p>
                      {step.details && step.text && step.details !== step.text && <p>{step.details}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            {count > 1 && <div className="p-workflow-controls">
              <button type="button" disabled={index === 0} onClick={() => select(index - 1)} aria-label="Предыдущий этап">
                <StepArrow back />
              </button>
              <button type="button" onClick={() => select((index + 1) % count)}>
                {index === count - 1 ? 'К первому этапу' : 'Следующий этап'} <StepArrow />
              </button>
            </div>}
          </article>
        </div>
        <div className="p-process-note">
          <div><p>{s.body}</p><p>{s.footnote}</p></div>
          <Action action={s.cta} secondary />
        </div>
      </div>
    </section>
  );
}
