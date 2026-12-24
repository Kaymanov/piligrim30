import Image from 'next/image';
import { useContacts } from '@/components/providers/HomepageProvider';
import { openLeadModal } from '@/lib/modal-events';
import styles from './Coverage.module.css';

const steps = [
  ['Обсудим ситуацию', 'Позвоните или напишите в MAX. Юрист ответит на вопросы и предложит план действий.'],
  ['Подготовим документы', 'Расскажем, какие документы нужны и как передать их дистанционно.'],
  ['Будем вести дело', 'Сообщим о ходе дела и объясним, когда потребуется ваше участие.'],
];

export function Coverage() {
  const { max_url } = useContacts();
  return (
    <section className={`p-container ${styles.coverage}`} aria-labelledby="coverage-title" id="coverage">
      <div className={styles.banner}>
        <div>
          <p className={styles.label}>
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 13v-2a9 9 0 0 1 18 0v5a5 5 0 0 1-5 5h-3" />
              <rect x="3" y="11" width="4.5" height="7" rx="1.7" />
              <rect x="16.5" y="11" width="4.5" height="7" rx="1.7" />
              <rect x="10" y="20" width="4" height="2" rx="1" fill="currentColor" stroke="none" />
            </svg>
            Дистанционная помощь
          </p>
          <h2 id="coverage-title">Работаем <br />по всей России</h2>
          <p className={styles.summary}>Все услуги доступны дистанционно. Пройти банкротство можно из своего города.</p>
        </div>
        <Image src="/images/coverage.svg" width={760} height={419} unoptimized
          alt="Маршруты из офиса в Астрахани по всей России" />
      </div>
      <ol className={styles.steps}>
        {steps.map(([title, text], index) => (
          <li key={title}>
            <b aria-hidden="true">0{index + 1}</b>
            <div><h3>{title}</h3><p>{text}</p></div>
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        <button type="button" className="p-button" onClick={() => openLeadModal()}>Бесплатная консультация</button>
        {max_url && <a className="p-button p-button-outline" href={max_url} target="_blank" rel="noopener noreferrer">Написать в MAX</a>}
      </div>
    </section>
  );
}
