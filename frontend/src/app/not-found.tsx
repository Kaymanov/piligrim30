import Link from 'next/link';
import styles from './not-found.module.css';

function Compass() {
  return (
    <svg viewBox="0 0 480 340" role="img" aria-label="Ошибка 404">
      <g fill="none" stroke="#a2c6ff">
        <circle cx="240" cy="172" r="135" opacity=".22" strokeDasharray="3 7" />
        <circle cx="240" cy="172" r="110" opacity=".25" />
        <circle cx="240" cy="172" r="72" strokeWidth="11" />
        <circle cx="240" cy="172" r="60" strokeWidth="5" strokeDasharray="1 6.85" />
      </g>
      <g fill="#fff" fontSize="208" fontWeight="650" textAnchor="middle">
        <text x="85" y="244">4</text>
        <text x="395" y="244">4</text>
      </g>
      <g className={styles.needle}>
        <path d="M278 129L253 185L227 159Z" fill="#ffa68c" />
        <path d="M202 215L253 185L227 159Z" fill="#eff6ff" />
        <circle cx="240" cy="172" r="8" fill="#1c3970" stroke="white" strokeWidth="3" />
      </g>
      <g fill="#c3d9ff">
        <path id="compass-star" d="M110 57l3 11 11 3-11 3-3 11-3-11-11-3 11-3Z" />
        <use href="#compass-star" x="262" y="202" />
        <circle cx="345" cy="66" r="4" />
        <circle cx="90" cy="272" r="4" />
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <div className={styles.page}>
      <section className={styles.banner}>
        <div>
          <h1>Страница не найдена</h1>
          <p>Возможно, ссылка устарела или в адресе есть ошибка. Выберите нужный раздел или свяжитесь с юристом.</p>
          <div className={styles.actions}>
            <Link href="/">На главную</Link>
            <Link href="/#contact">Контакты</Link>
          </div>
        </div>
        <Compass />
      </section>
      <nav className={styles.links} aria-label="Популярные услуги">
        <Link href="/bankrotstvo-fizicheskih-lic">Банкротство физлиц</Link>
        <Link href="/spisanie-dolgov">Освобождение от долгов</Link>
        <Link href="/services">Все услуги</Link>
      </nav>
    </div>
  );
}
