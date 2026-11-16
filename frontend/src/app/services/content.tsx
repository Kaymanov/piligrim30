"use client";
import Image from 'next/image';
import { PageIntro } from '@/components/ui/PageIntro';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { openLeadModal } from '@/lib/modal-events';
import type { Service } from '@/lib/api';

const ADDITIONAL_SERVICES = [
  {
    title: "Жилищные споры",
    description:
      "Защита прав в жилищных правоотношениях, споры с управляющими компаниями, выселение, вселение.",
    image: "/images/service-img/housing.webp",
  },
  {
    title: "Наследственные споры",
    description:
      "Оспаривание завещаний, восстановление сроков, раздел наследственного имущества.",
    image: "/images/service-img/inheritance.webp",
  },
  {
    title: "Защита прав потребителей",
    description:
      "Возврат товаров, компенсация за некачественные услуги, претензии и суды.",
    image: "/images/service-img/consumers.webp",
  },
  {
    title: "Семейные споры",
    description:
      "Расторжение брака, раздел имущества, алименты, определение места жительства детей.",
    image: "/images/service-img/family.webp",
  },
  {
    title: "Трудовые споры",
    description:
      "Незаконное увольнение, невыплата зарплаты, восстановление на работе.",
    image: "/images/service-img/labor.webp",
  },
  {
    title: "Защита интересов участников СВО",
    description:
      "Юридическая помощь участникам СВО и членам их семей по любым правовым вопросам.",
    image: "/images/service-img/svo.webp",
  },
  {
    title: "Споры в ЖКХ",
    description:
      "Перерасчёт коммунальных платежей, споры с ресурсоснабжающими организациями.",
    image: "/images/service-img/zhkh.webp",
  },
  {
    title: "Прочие юридические вопросы",
    description:
      "Любые правовые ситуации — проконсультируем и поможем найти решение.",
    image: "/images/service-img/other.webp",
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

export default function ServicesPage({ managed }: { managed?: Service | null }) {
  return <><PageIntro eyebrow="Юридический кабинет" title={managed?.h1 || managed?.title || 'Юридические услуги в Астрахани'} description={managed?.short_description || 'Помимо банкротства физических лиц, наш кабинет оказывает юридические услуги в любых видах правоотношений.'} />
    <section className="p-section"><div className="p-container"><header className="p-section-heading"><div><p className="p-section-eyebrow">Направления работы</p><h2>Дополнительные услуги</h2><p>Юридическая помощь по широкому спектру правовых вопросов</p></div></header>
    <div className="p-additional-grid">{ADDITIONAL_SERVICES.map(service=><article className="p-additional-card" key={service.title}><div className="p-additional-cover"><Image src={service.image} alt="" fill sizes="(max-width: 719px) 100vw, (max-width: 1100px) 50vw, 25vw"/></div><div><h3>{service.title}</h3><p>{service.description}</p></div></article>)}</div>
    </div></section>
    <section className="p-section p-section-tint"><div className="p-container"><header className="p-section-heading"><div><p className="p-section-eyebrow">Чем поможем</p><h2>Перечень услуг</h2><p>Полный список юридических услуг, которые мы оказываем</p></div></header><ul className="p-service-situation-list p-feature-icons">{SERVICE_LIST.map(item=><li key={item}><span className="p-icon-well"><LegalIcon name="memo-check-circle" size={22}/></span><span>{item}</span></li>)}</ul><div className="p-additional-note"><h3>Обратите внимание</h3><p>Консультация по вопросам, не связанным с прохождением процедуры банкротства граждан — платная, стоимость составляет 1 000 рублей за 1 час.</p></div><button type="button" className="p-button" onClick={()=>openLeadModal()}>Получить консультацию</button></div></section>
  </>;
}
