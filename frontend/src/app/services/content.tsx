"use client";
import Link from "next/link";
import Image from 'next/image';
import { useState } from 'react';
import { useContacts } from '@/components/providers/HomepageProvider';
import { Dialog } from '@/components/ui/Dialog';
import '../bankrotstvo-fizicheskih-lic/service.css';
import './catalog.css';

import { openLeadModal } from '@/lib/modal-events';
import { mediaUrl, type Service } from '@/lib/api';

const ADDITIONAL_SERVICES = [
  {
    title: "Жилищные споры",
    description:
      "Защита прав в жилищных правоотношениях, споры с управляющими компаниями, выселение, вселение.",
    caption: "Вселение, выселение и споры об использовании жилья.",
    image: "/images/catalog/housing.webp",
  },
  {
    title: "Наследственные споры",
    description:
      "Оспаривание завещаний, восстановление сроков, раздел наследственного имущества.",
    caption: "Завещания, сроки принятия наследства и раздел имущества.",
    image: "/images/catalog/inheritance.webp",
  },
  {
    title: "Защита прав потребителей",
    description:
      "Возврат товаров, компенсация за некачественные услуги, претензии и суды.",
    caption: "Возврат товара и претензии к качеству услуг.",
    image: "/images/catalog/consumers.webp",
  },
  {
    title: "Семейные споры",
    description:
      "Расторжение брака, раздел имущества, алименты, определение места жительства детей.",
    caption: "Развод, алименты, раздел имущества и споры о детях.",
    image: "/images/catalog/family.webp",
  },
  {
    title: "Трудовые споры",
    description:
      "Незаконное увольнение, невыплата зарплаты, восстановление на работе.",
    caption: "Увольнение, задержка зарплаты и восстановление на работе.",
    image: "/images/catalog/labor.webp",
  },
  {
    title: "Защита интересов участников СВО",
    description:
      "Юридическая помощь участникам СВО и членам их семей по любым правовым вопросам.",
    caption: "Помощь участникам СВО и членам их семей.",
    image: "/images/catalog/svo.webp",
  },
  {
    title: "Споры в ЖКХ",
    description:
      "Перерасчёт коммунальных платежей, споры с ресурсоснабжающими организациями.",
    caption: "Перерасчёт платежей и споры с поставщиками услуг.",
    image: "/images/catalog/zhkh.webp",
  },
  {
    title: "Прочие юридические вопросы",
    description:
      "Любые правовые ситуации — проконсультируем и поможем найти решение.",
    caption: "Обсудим Ваш вопрос и предложим дальнейшие действия.",
    image: "/images/catalog/other.webp",
  },
];

const SERVICE_LIST = [
  "Составление писем, запросов, актов и иных документов",
  "Составление документов правового характера (претензии, жалобы, заявления, возражения, ходатайства)",
  "Подготовка исковых заявлений, апелляционных и кассационных жалоб",
  "Составление проектов договоров, контрактов, соглашений, в том числе мировых",
  "Юридическое сопровождение сделок",
  "Юридическое сопровождение деятельности организаций и ИП",
  "Представительство в суде",
  "Работа по исполнительным производствам (с приставами)",
];

const defaultNote = "Консультация по вопросам, не связанным с прохождением процедуры банкротства граждан — платная, стоимость составляет 1 000 рублей за 1 час.";
const oldIntro = "Помимо банкротства физических лиц, наш кабинет оказывает юридические услуги в любых видах правоотношений.";
const intro = "Поможем разобраться в споре, подготовим документы и представим Ваши интересы в суде.";

export default function ServicesPage({ managed }: { managed?: Service | null }) {
  const contacts = useContacts();
  const [selected, setSelected] = useState<number | null>(null);
  const items = managed?.keep_catalog ? managed.catalog_items : undefined;
  const cards = items?.filter(item => item.kind === 'card').map(item => {
    const photo = item.default_image?.replace('/images/service-img/', '/images/catalog/');
    const original = ADDITIONAL_SERVICES.find(card => card.image === photo);
    return {
      ...item,
      image: mediaUrl(item.image) || photo || '/images/catalog/other.webp',
      // Keep abbreviated captions only for unchanged seed descriptions.
      caption: original && original.description === item.description ? original.caption : item.description,
    };
  }) ?? ADDITIONAL_SERVICES.map((card, id) => ({ ...card, id }));
  const lines = items?.filter(item => item.kind === 'line') ?? SERVICE_LIST.map((title, id) => ({ title, id }));
  const notes = items?.filter(item => item.kind === 'note') ?? [
    { id: 0, title: 'Обратите внимание', description: defaultNote },
  ];
  const current = cards.find(card => card.id === selected);
  const heading = managed?.h1 || managed?.title || 'Юридические услуги по всей России';
  const description = managed?.short_description;
  const terms = notes.map(note => note.description === defaultNote && note.title === 'Обратите внимание'
    ? <p key={note.id}>Консультация по вопросам, не связанным с банкротством граждан<strong>1 000 ₽ за час</strong></p>
    : <p key={note.id}><b>{note.title}</b><br />{note.description}</p>);

  function book() {
    setSelected(null);
    openLeadModal(current ? { initialMessage: current.title } : undefined);
  }

  return <div className="bankruptcy-service services-page">
    <div className="tint">
      <div className="wrap">
        <nav className="crumb" aria-label="Хлебные крошки"><Link href="/">Главная</Link> / Иные юридические услуги</nav>
        <div className="intro">
          <div>
            <h1>{heading === 'Юридические услуги по всей России' ? <>Юридические услуги <span>по всей России</span></> : heading}</h1>
            <p className="desc">{!description || description === oldIntro ? intro : description}</p>
          </div>
          <div className="price">{terms}
            <button type="button" className="btn" onClick={book}>Записаться на консультацию</button>
          </div>
        </div>
      </div>
    </div>
    {cards.length > 0 && <section className="wrap catalog">
      <h2>С чем Вам нужна помощь?</h2>
      <div className="cards">{cards.map(card => (
        <button key={card.id} type="button" className="card" aria-haspopup="dialog" onClick={() => setSelected(card.id)}>
          <Image alt="" src={card.image} width={960} height={640}
            sizes="(max-width:580px) 31vw, (max-width:1100px) 45vw, 280px" />
          <b>{card.title}</b><span>{card.caption}</span><em>Консультация</em>
        </button>
      ))}</div>
    </section>}
    {lines.length > 0 && <section className="work">
      <div className="wrap">
        <h2>Чем поможет юрист</h2>
        <ul>{lines.map(line => <li key={line.id}>{line.title}</li>)}</ul>
      </div>
    </section>}
    <div className="wrap">
      <div className="cta">
        <div><h2>Не нашли свой вопрос?</h2><p>Позвоните, чтобы уточнить, сможем ли мы помочь.</p></div>
        <a className="btn outline" href={contacts.tel}>{contacts.phone}</a>
      </div>
    </div>
    <Dialog open={!!current} onClose={() => setSelected(null)} title={current?.title ?? ''} className="catalog-dialog">
      <p>{current?.description}</p>
      {terms}
      <button type="button" className="btn" onClick={book}>Записаться на консультацию</button>
    </Dialog>
  </div>;
}
