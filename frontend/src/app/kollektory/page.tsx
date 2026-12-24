import Link from "next/link";
import { StaticSchema } from "@/components/seo/JsonLd";
import { staticMetadata } from "@/lib/seo";
import Image from "next/image";
import { getServicePageSSR } from "@/lib/server-api";
import { sanitizeHtml } from "@/lib/sanitize";
import { mediaUrl } from "@/lib/api";
import "../bankrotstvo-fizicheskih-lic/service.css";
import { CallLawyer } from "./CallLawyer";
import "./collectors.css";

export const generateMetadata = staticMetadata("/kollektory", {
  title: "Защита от коллекторов — помощь юриста по всей России",
  description: "Поможем оценить действия коллекторов, собрать подтверждения нарушений и подготовить жалобу. Консультируем дистанционно во всех регионах России.",
});

const defaultHeading = "Защита от коллекторов по всей России";
const anchors = ["about", "limits", "when", "steps"];
const fallback = `
<h2>С чем Вы столкнулись?</h2>
<h3>Постоянно звонят с разных номеров</h3><p>Покажите юристу историю вызовов за несколько дней. По датам, времени и названиям организаций он проверит, как часто с Вами связывался каждый взыскатель.</p>
<h3>Звонят рано утром или поздно вечером</h3><p>Отметьте время звонков и город, где Вы находились. Юрист сопоставит эти данные с датами вызовов и проверит, были ли нарушения.</p>
<h3>Пишут с угрозами или оскорбляют</h3><p>Сохраните переписку целиком, чтобы были видны отправитель, даты и содержание сообщений. Юрист поможет описать произошедшее в жалобе.</p>
<h3>Беспокоят родственников или коллег</h3><p>Расскажите, кому звонили, как представился собеседник и что он сообщил о долге. Юрист уточнит обстоятельства разговора и предложит дальнейшие действия.</p>
<h3>Требуют вернуть чужой долг</h3><p>Вспомните, кого спрашивали и от имени какой организации звонили. Поможем составить обращение с просьбой проверить номер и прекратить ошибочные звонки.</p>
<h2>Что запрещено коллекторам</h2>
<p>При взыскании долга нельзя угрожать расправой, оказывать психологическое давление, унижать человека или вводить его в заблуждение о размере долга.</p>

<h3>Как часто могут звонить?</h3>
<ul><li><strong>1</strong>раз в сутки</li><li><strong>2</strong>раза в неделю</li><li><strong>8</strong>раз в месяц</li></ul>
<p>Это общие пределы для разговоров по инициативе взыскателя, в том числе с голосовым роботом. Лимиты считают отдельно по каждому обязательству за календарную неделю и месяц. Пропущенный вызов сам по себе разговором не считается.</p>

<h3>Когда звонить нельзя?</h3>
<p>В рабочие дни <strong>с 22:00 до 08:00</strong></p><p>В выходные и нерабочие праздники <strong>с 20:00 до 09:00</strong></p>
<p>Время местное, по известному взыскателю месту жительства или пребывания должника. Закон № 230-ФЗ, <a href="https://www.consultant.ru/document/cons_doc_LAW_200497/d273bf73ebb15b14ee63a919fb795a39c21d260a/">статья 6</a> и <a href="https://www.consultant.ru/document/cons_doc_LAW_200497/89ed8935f0c77db72c94afba79dd97160ca915a4/">статья 7</a>.</p>
<h2>Что подготовить к консультации</h2><ul><li><strong>Если Вам звонят</strong> Снимок журнала вызовов с номерами, датами и временем. Если помните имя собеседника и компанию, запишите их.</li><li><strong>Если Вам пишут</strong> Снимки экрана с сообщениями, именем или номером отправителя. Оставьте видимыми дату и время.</li></ul><p>Если записей нет, начните с рассказа о том, что произошло.</p>

<h2>Как поможет юрист</h2><p>Изучим материалы и объясним, есть ли основания для жалобы. Если они есть, подберём адресата, подготовим обращение и приложим подтверждающие документы.</p>`;

export default async function CollectorsPage() {
  const service = await getServicePageSSR("kollektory");
  const heading = service?.h1 || service?.title || defaultHeading;
  // CKEditor uses H2 for sections and H3 for situations in the first section.
  const sections = sanitizeHtml(service?.content || fallback).trim().split(/(?=<h2\b)/i);
  const [intro, ...categories] = sections[0].split(/<h3\b[^>]*>/i);
  sections[0] = intro;

  return <div className="bankruptcy-service collectors">
    <StaticSchema path="/kollektory" />
    <div className="tint">
      <div className="wrap">
        <nav className="crumb" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link> / <Link href="/services">Услуги</Link> / {service?.title || "Защита от коллекторов"}
        </nav>
        <div className="hero">
          <div>
            <div className="tag">Юридическое сопровождение</div>
            <h1>{heading === defaultHeading ? <>Защита<br />от коллекторов <span>по всей России</span></> : heading}</h1>
            <p className="desc">{service?.short_description || "Вам звонят по ночам, пишут с угрозами или беспокоят близких? Разберём звонки и переписку, проверим действия взыскателей и поможем подготовить жалобу."}</p>
            <div className="benefits">
              <div className="free">
                <i aria-hidden="true" style={{ maskImage: "url(/images/legal/memo-check-circle.svg)" }} />
                Бесплатная консультация
              </div>
            </div>
            <div className="actions">
              <Link className="btn" href="/#contact">
                <i aria-hidden="true" style={{ maskImage: "url(/images/legal/messages-text.svg)" }} />
                Записаться на консультацию
              </Link>
              <CallLawyer />
            </div>
          </div>
          <figure>
            <Image src={mediaUrl(service?.cover_image) || "/images/collector-call.webp"}
              alt="Входящий звонок и блокнот для записи деталей разговора"
              width={1536} height={1024} sizes="(max-width: 740px) 91vw, 45vw" priority />
          </figure>
        </div>
      </div>
    </div>
    <div className="wrap">
      <div className="read">
        <aside>
          <strong>На этой странице</strong>
          <a href="#about"><small>01</small>Ваша ситуация</a>
          <a href="#limits"><small>02</small>Ограничения по закону</a>
          <a href="#when"><small>03</small>Что подготовить</a>
          <a href="#steps"><small>04</small>Помощь юриста</a>
        </aside>
        <article>{sections.map((html,index) => (
          <section key={index} id={anchors[index] ?? 'section-'+index}>
            <div dangerouslySetInnerHTML={{__html: html}} />
            {index === 0 && categories.length > 0 && (
              <div className="steps">
                {categories.map((category, i) => {
                  const [title, body] = category.split(/<\/h3>/i);
                  return (
                    <details name="situation" key={i} open={i === 0}>
                      <summary data-n={String(i + 1).padStart(2, "0")}>
                        <span dangerouslySetInnerHTML={{ __html: title }} />
                      </summary>
                      <div className="detail" dangerouslySetInnerHTML={{ __html: body }} />
                    </details>
                  );
                })}
              </div>
            )}
          </section>
        ))}</article>
      </div>
      <div className="cta">
        <div>
          <h2>Обсудим Вашу ситуацию?</h2>
          <p>Первая консультация бесплатна.</p>
        </div>
        <Link className="btn outline" href="/#contact">Записаться на консультацию</Link>
      </div>
    </div>
  </div>;
}
