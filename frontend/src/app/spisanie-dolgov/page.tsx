import Link from "next/link";
import { BankruptcyOffer } from "@/components/templates/BankruptcyOffer";
import { StaticSchema } from "@/components/seo/JsonLd";
import { staticMetadata } from "@/lib/seo";
import Image from "next/image";
import { getServicePageSSR } from "@/lib/server-api";
import { sanitizeHtml } from "@/lib/sanitize";
import { mediaUrl } from "@/lib/api";
import "../bankrotstvo-fizicheskih-lic/service.css";
import "./debt.css";

export const generateMetadata = staticMetadata("/spisanie-dolgov", {
  title: "Освобождение от долгов через банкротство — Правовой Пилигрим",
  description: "Разберём долги по кредитам, картам и микрозаймам. Объясним, от каких обязательств можно освободиться в вашей ситуации. Работаем по всей России.",
});

const defaultHeading = "Освобождение от долгов по всей России";
const anchors = ["about", "when", "steps"];
const fallback = `
<h2>Какие долги можно списать?</h2><p>Выберите вид долга, чтобы узнать, что юрист уточнит на консультации.</p>
<h3>Кредиты и кредитные карты</h3><p>В каких банках Вы брали кредиты? Для первичного разбора полезно знать остаток по каждому договору, сумму ежемесячных платежей и дату последнего платежа.</p>
<h3>Микрозаймы</h3><p>Перечислите микрофинансовые организации. Если Вы продлевали займы, отметьте, сколько уже заплатили и какую сумму с Вас требуют сейчас.</p>
<h3>Долги по распискам</h3><p>Расскажите, когда Вы получили деньги и какую часть вернули. Если сохранились расписка или подтверждения переводов, покажите их юристу.</p>
<h3>Коммунальные платежи</h3><p>Уточните, за какой период накопилась задолженность и по какому адресу. Для обсуждения подойдёт последняя квитанция с расчётом долга.</p>
<h3>Налоги и штрафы</h3><p>Покажите уведомления или требования, если они у Вас есть. Юрист уточнит, за что начислена каждая сумма и когда возникла задолженность.</p>
<h2>Что важно обсудить отдельно</h2><p>Если у Вас есть такие обязательства, предупредите юриста. Он объяснит, как банкротство может повлиять на каждое из них.</p><ul><li>Алименты</li><li>Возмещение вреда жизни или здоровью</li><li>Субсидиарная ответственность</li><li>Долги по зарплате сотрудникам</li></ul>
<h2>Как подготовиться к консультации</h2><p>Составьте список кредиторов и укажите примерную сумму каждого долга. Если у Вас есть письма от взыскателей или постановления приставов, возьмите их с собой.</p><p><a href="/bankrotstvo-fizicheskih-lic#steps">Все 8 этапов банкротства →</a></p>`;

export default async function DebtPage() {
  const service = await getServicePageSSR("spisanie-dolgov");
  const heading = service?.h1 || service?.title || defaultHeading;
  // H2 starts a section, H3 in the first section starts a debt category.
  const sections = sanitizeHtml(service?.content || fallback).trim().split(/(?=<h2\b)/i);
  const [intro, ...categories] = sections[0].split(/<h3\b[^>]*>/i);
  sections[0] = intro;

  return <div className="bankruptcy-service debt-service">
    <StaticSchema path="/spisanie-dolgov" />
<div className="tint">
<div className="wrap">
<div className="crumb">
<Link href="/">Главная</Link> / <Link href="/services">Услуги</Link> / {service?.title || 'Освобождение от долгов'}</div>
<div className="hero">
<div>
<div className="tag">Юридическое сопровождение</div>
<h1>{heading === defaultHeading ? <>Освобождение<br />от долгов <span>по всей России</span>
</> : heading}</h1>
<p className="desc">{service?.short_description || 'Разберём Ваши кредиты, займы и другие долги. Объясним, какие обязательства могут сохраниться после банкротства и какие документы понадобятся.'}</p>
<BankruptcyOffer />
<div className="actions">
<Link className="btn" href="/#contact">
<i aria-hidden="true" style={{maskImage:"url(/images/legal/messages-text.svg)"}} /> Записаться на консультацию</Link>
<Link className="btn outline" href="/#quiz">Проверить за 1 минуту</Link>
</div>
</div>
<figure>
<Image src={mediaUrl(service?.cover_image) || "/images/debt-consultation.webp"} alt="Разбор документов на консультации" width={1200} height={800} priority />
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
<small>01</small>Виды долгов</a>
<a href="#when">
<small>02</small>Особые обязательства</a>
<a href="#steps">
<small>03</small>Подготовка к встрече</a>
</aside>
<article>{sections.map((html,index) => (
  <section key={index} id={anchors[index] ?? 'section-'+index}>
    <div dangerouslySetInnerHTML={{__html: html}} />
    {index === 0 && categories.length > 0 && (
      <div className="steps">
        {categories.map((category, i) => {
          const [title, body] = category.split(/<\/h3>/i);
          return (
            <details name="debt" key={i} open={i === 0}>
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
<h2>Остались вопросы?</h2>
<p>Посмотрите <Link href="/#faq">ответы на частые вопросы</Link> или обсудите ситуацию с юристом.</p>
</div>
<Link className="btn outline" href="/#contact">Записаться на консультацию</Link>
</div>
</div>

  </div>;
}
