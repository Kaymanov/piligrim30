import Link from "next/link";
import { StaticSchema } from "@/components/seo/JsonLd";
import { staticMetadata } from "@/lib/seo";
import Image from "next/image";
import { getServicePageSSR } from "@/lib/server-api";
import { sanitizeHtml } from "@/lib/sanitize";
import { mediaUrl } from "@/lib/api";
import "../bankrotstvo-fizicheskih-lic/service.css";
import "./key.css";

export const generateMetadata = staticMetadata("/bankrotstvo-pod-klyuch", {
  title: "Банкротство под ключ по всей России — стоимость и рассрочка",
  description: "Сопровождаем дело от подготовки документов до завершения процедуры. В офис приезжать не нужно. Узнайте стоимость услуг и условия рассрочки.",
});

const defaultHeading = "Банкротство под ключ по всей России";
const anchors = ["advantages", "about", "when", "steps"];
const icons = ["clock", "memo-check-circle", "messages-text", "memo-list-shield"];
const fallback = `
<h2>Преимущества банкротства под ключ</h2>
<h3>Меньше времени на сбор документов</h3><p>Юрист выяснит, какие справки нужны, и соберёт те, которые может получить самостоятельно. Вы получите список того, что потребуется именно от Вас.</p>
<h3>Меньше риска пропустить важную деталь</h3><p>Перед подачей заявления юрист сверит суммы долгов, список кредиторов и приложения. Если чего-то не хватает, Вы узнаете об этом до обращения в суд.</p>
<h3>Помощь при общении с кредиторами</h3><p>Если кредитор потребует больше, чем Вы ожидали, передайте письмо юристу. Он проверит расчёт и при необходимости подготовит возражения.</p>
<h3>Поддержка в суде</h3><p>Юрист представит Ваши интересы на заседаниях. Если понадобится Ваше личное участие, он заранее объяснит, как подготовиться и что взять с собой.</p>
<h2>Что входит в услугу</h2>
<h3>Сбор документов</h3><p>Уточним, какие справки и выписки нужны по Вашему делу. Соберём документы и проверим, всё ли готово для подачи заявления.</p>
<h3>Заявление в суд</h3><p>Подготовим заявление о банкротстве, приложим собранные документы и подадим их в суд.</p>
<h3>Работа с финансовым управляющим</h3><p>Передадим документы управляющему и ответим на запросы. Если потребуются дополнительные сведения, объясним, что нужно предоставить.</p>
<h3>Участие в судебных заседаниях</h3><p>Представим Ваши интересы в суде. Если понадобится Ваше личное участие, заранее обсудим, как подготовиться.</p>
<h3>Защита интересов в споре с кредиторами</h3><p>Проверим требования кредиторов. Если обнаружим необоснованные начисления, подготовим возражения и представим их в суде.</p>
<h2>Когда понадобится Ваше участие</h2>
<h3>На первой встрече</h3><p>Расскажите о долгах, доходах и имуществе. Покажите документы, которые уже есть на руках.</p>
<h3>В ходе дела</h3><p>Отвечайте на уточняющие вопросы юриста и сообщайте, если получили новые письма от кредиторов.</p>

<h2>Стоимость и рассрочка</h2><p>На бесплатной консультации обсудим объём работы и стоимость сопровождения. Если Вам удобнее платить частями, согласуем график платежей до подписания договора.</p><a href="/bankrotstvo-fizicheskih-lic#steps">Все 8 этапов банкротства →</a>`;

export default async function TurnkeyPage() {
  const service = await getServicePageSSR("bankrotstvo-pod-klyuch");
  const heading = service?.h1 || service?.title || defaultHeading;
  // CKEditor uses H2 for sections and H3 for the individual items.
  const sections = sanitizeHtml(service?.content || fallback).trim().split(/(?=<h2\b)/i);

  return <div className="bankruptcy-service turnkey">
    <StaticSchema path="/bankrotstvo-pod-klyuch" />
<div className="tint">
<div className="wrap">
<div className="crumb">
<Link href="/">Главная</Link> / <Link href="/services">Услуги</Link> / {service?.title || 'Банкротство под ключ'}</div>
<div className="hero">
<div>
<div className="tag">Юридическое сопровождение</div>
<h1>{heading === defaultHeading ? <>Банкротство<br />под ключ <span>по всей России</span>
</> : heading}</h1>
<p className="desc">{service?.short_description || 'Соберём документы, подадим заявление и представим Ваши интересы в суде. С финансовым управляющим и кредиторами будем общаться сами.'}</p>
<div className="benefits">
        <div className="free">
          <i aria-hidden="true" style={{ maskImage: "url(/images/legal/calendar.svg)" }} />
          Оплата в рассрочку
        </div>
        <div className="free">
          <i aria-hidden="true" style={{ maskImage: "url(/images/legal/memo-check-circle.svg)" }} />
          Бесплатная консультация
        </div>
      </div>

<div className="actions">
<Link className="btn" href="/#contact">
<i aria-hidden="true" style={{maskImage:"url(/images/legal/messages-text.svg)"}} /> Записаться на консультацию</Link>
<Link className="btn outline" href="/#quiz">Проверить за 1 минуту</Link>
</div>
</div>
<figure>
<Image src={mediaUrl(service?.cover_image) || "/images/oleg-consultation.webp"} alt="Юрист на консультации" width={1200} height={800} priority />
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
<a href="#advantages"><small>01</small>Преимущества</a>
<a href="#about"><small>02</small>Что входит в услугу</a>
<a href="#when"><small>03</small>Ваше участие</a>
<a href="#steps"><small>04</small>Стоимость и рассрочка</a>
</aside>
<article>{sections.map((html,index) => {
  const [intro, ...items] = html.split(/(?=<h3\b)/i);
  return (
    <section key={index} id={anchors[index] ?? 'section-'+index}>
      <div dangerouslySetInnerHTML={{__html: intro}} />
      <div className={index === 2 ? "roles" : index === 1 ? "steps" : undefined}>
        {items.map((item, i) => {
          if (index === 1) {
            const [title, body] = item.replace(/^<h3\b[^>]*>/i, "").split(/<\/h3>/i);
            return (
              <details name="service" key={i} open={i === 0}>
                <summary data-n={String(i + 1).padStart(2, "0")}>
                  <span dangerouslySetInnerHTML={{ __html: title }} />
                </summary>
                <div className="detail" dangerouslySetInnerHTML={{ __html: body }} />
              </details>
            );
          }
          return <div key={i} className={index === 0 ? "adv" : undefined}>
            {index === 0 && <div><i aria-hidden="true" style={{maskImage: `url(/images/legal/${icons[i] ?? "memo-check-circle"}.svg)`}} /></div>}
            <div dangerouslySetInnerHTML={{ __html: item }} />
          </div>;
        })}
      </div>
    </section>
  );
})}</article>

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
