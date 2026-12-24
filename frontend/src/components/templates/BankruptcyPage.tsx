import Link from "next/link";
import Image from "next/image";
import { StaticSchema } from "@/components/seo/JsonLd";
import { Action } from "@/components/home/Action";
import { BankruptcyOffer } from "./BankruptcyOffer";
import { sanitizeHtml } from "@/lib/sanitize";
import { mediaUrl } from "@/lib/api";
import { getHomepageSSR } from "@/lib/homepage-server";
import "@/app/bankrotstvo-fizicheskih-lic/service.css";
import "./astrakhan.css";

const anchors = ["about","when","steps"];
const durations = ["30–60 минут", "от 1 часа", "от 1 часа", "30–60 минут", "30–60 дней", "1–3 рабочих дня", "4–12 месяцев", "1–2 месяца"];

type Props = {
  regional?: boolean;
  heading: string;
  title: string;
  content: string;
  description?: string;
  cover?: string;
};

const lead = { action: 'lead', label: 'Записаться на консультацию', href: '' } as const;

export async function BankruptcyPage({regional, heading, title, content, description, cover}: Props) {
  const region = regional ? 'в Астрахани' : 'по всей России';
  const defaultHeading = 'Банкротство физических лиц ' + region;
  const settings = regional ? (await getHomepageSSR())?.settings : undefined;
  const phone = settings?.phone || '+7 (996) 505-70-50';
  const [street, office] = (settings?.address || 'Астрахань, ул. Савушкина, 43, офис 103, 1 этаж').split(/,\s*(?=офис\s)/i);
  // CKEditor uses H2 for sections and H3 for stages in the third section.
  const sections = sanitizeHtml(content).trim().split(/(?=<h2\b)/i);
  // The regional CMS page stores the hero introduction before the first H2.
  const introHtml = regional && !/^<h2\b/i.test(sections[0]) ? sections.shift() : undefined;
  const stages: { heading: string; description: string }[] = [];
  if (sections[2]) {
    const [intro,...items] = sections[2].split(/<h3[^>]*>/i);
    sections[2] = intro;
    for (const item of items) {
      const [heading,description] = item.split(/<\/h3>/i);
      stages.push({heading,description});
    }
  }
  return <div className={regional ? "bankruptcy-service astrakhan" : "bankruptcy-service"}>
    <StaticSchema path={regional ? "/bankrotstvo-v-astrahani" : "/bankrotstvo-fizicheskih-lic"} />

<div className="tint">
<div className="wrap">
<div className="crumb">
<Link href="/">Главная</Link> / <Link href="/services">Услуги</Link> / {title}</div>
<div className="hero">
<div>
<div className="tag">{regional ? 'Астрахань и Астраханская область' : 'Юридическое сопровождение'}</div>
<h1>{heading === defaultHeading ? <>Банкротство<br />физических лиц <span>{region}</span>
</> : heading}</h1>
{introHtml ? <div className="desc" dangerouslySetInnerHTML={{__html: introHtml}} /> : <p className="desc">{description || 'Законное освобождение от долгов по кредитам, микрозаймам и распискам через процедуру судебного банкротства.'}</p>}
<BankruptcyOffer />
<div className="actions">
{regional ? <>
<Action className="btn" icon="messages-text" action={lead} />
<a className="btn outline" href="#office">Как нас найти</a>
</> : <>
<Link className="btn" href="/#contact">
<i aria-hidden="true" style={{maskImage:"url(/images/legal/messages-text.svg)"}} /> Записаться на консультацию</Link>
<Link className="btn outline" href="/#quiz">Проверить за 1 минуту</Link>
</>}
</div>
</div>
<figure>
{regional ? <Image src="/images/astrakhan-kremlin.jpg" alt="Астраханский кремль" width={1280} height={854} sizes="(max-width:740px) 91vw, 550px" priority /> :
<Image src={mediaUrl(cover) || "/images/bankruptcy-consultation.webp"} alt="Разбор документов на консультации" width={1200} height={800} priority />}
</figure>
</div>
<div className="note">
<i aria-hidden="true" style={{maskImage:"url(/images/legal/document.svg)"}} /> Гражданин может быть признан банкротом по решению арбитражного суда или во внесудебном порядке бесплатно через МФЦ.</div>
</div>
</div>
<div className="wrap">
<div className="read">
<aside>
<strong>На этой странице</strong>
<a href="#about">
<small>01</small>{regional ? 'Приём в Астрахани' : 'Что такое банкротство'}</a>
<a href="#when">
<small>02</small>{regional ? 'Что подготовить' : 'Вопросы к консультации'}</a>
<a href="#steps">
<small>03</small>Этапы процедуры</a>
{regional && <a href="#office"><small>04</small>Как нас найти</a>}
</aside>
<article>{sections.map((html,index) => (
  <section key={index} id={anchors[index] ?? 'section-'+index}>
    <div dangerouslySetInnerHTML={{__html: html}} />
    {index===2 && stages.length>0 && <>
      <p className="timing">Сроки ориентировочные и зависят от обстоятельств дела.</p>
      <div className="steps">{stages.map(({heading,description},i) => (
        <details name="stage" key={i} open={i===0}>
          <summary data-n={String(i+1).padStart(2,'0')}>
            <span dangerouslySetInnerHTML={{__html:heading}} />
            {durations[i] && <small>{durations[i]}</small>}
          </summary>
          <div className="detail">
            <div dangerouslySetInnerHTML={{__html:description}} />
            {durations[i] && <Image src={`/images/timeline/0${i+1}.webp`} alt="" width={900} height={400} />}
          </div>
        </details>
      ))}</div>
    </>}
  </section>
))}
{regional && <section id="office">
  <h2>Как нас найти</h2>
  <div className="location">
    <div>
      <strong>{street}</strong>
      <p>{office?.replace(/^офис/i, 'Офис').replace(', ', ' · ')}<br />
        {settings?.working_hours?.split(/\r?\n/)[0] || 'Пн–Пт, 10:00–18:00'} по местному времени</p>
      <a href={'tel:' + phone.replace(/[^+0-9]/g, '')}>{phone}</a>
    </div>
    <a href="https://yandex.ru/maps/org/pravovoy_piligrim/118982711511/" target="_blank" rel="noopener noreferrer">
      <Image src="/images/office-map.png" width={680} height={340} alt="Открыть адрес на Яндекс Картах" />
    </a>
  </div>
</section>}
</article>
</div>
<div className="cta">
<div>
{regional ? <>
<h2>Запишитесь на бесплатную консультацию</h2>
<p>Выберите удобный формат — в офисе или по телефону.</p>
</> : <>
<h2>Остались вопросы?</h2>
<p>Посмотрите <Link href="/#faq">ответы на частые вопросы</Link> или обсудите ситуацию с юристом.</p>
</>}
</div>
{regional ? <Action secondary className="btn outline" action={lead} /> :
<Link className="btn outline" href="/#contact">Записаться на консультацию</Link>}
</div>
{regional && <p className="credit">Фото Астраханского кремля — <a href="https://commons.wikimedia.org/wiki/File:The_Astrakhan_Kremlin_is_the_Bell_tower_with_a_clock_above_the_Prechistensky_gate_at_the_assumption_Cathedral.jpg">Александр Байдуков, Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>}
</div>

  </div>;
}
