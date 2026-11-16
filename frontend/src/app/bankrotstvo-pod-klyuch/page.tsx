import { StaticSchema } from "@/components/seo/JsonLd";
import { staticMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/templates/ManagedServicePage";

export const generateMetadata = staticMetadata("/bankrotstvo-pod-klyuch", {
  title: "Банкротство под ключ в Астрахани",
  description:
    "Полное сопровождение процедуры банкротства от первой консультации до освобождения от долгов. Вам не нужно разбираться самостоятельно.",
});

export default function BankrotstvoPodKlyuchPage() {
  return (
    <>
    <StaticSchema path="/bankrotstvo-pod-klyuch" />
    <ServicePage
      slug="bankrotstvo-pod-klyuch"
      title="Банкротство под ключ"
      h1="Банкротство под ключ в Астрахани"
      description="Поможем собрать документы, подготовить заявление и пройти процедуру с юридическим сопровождением. Объём работы и ваше участие обсудим после изучения ситуации."
      bankruptcy
      heroImage="/images/bankruptcy-consultation.webp"
      supportImage="/images/bankruptcy-property.webp"
      whenNeeded={[
        "Нет времени разбираться в процедуре",
        "Хотите минимум участия в процессе",
        "Нужно заранее оценить обстоятельства и риски",
        "Сложная ситуация с несколькими кредиторами",
      ]}
      steps={[
        {
          title: "Договор",
          description: "Заключаем договор с фиксированной стоимостью",
        },
        {
          title: "Документы",
          description: "Сами собираем все справки и выписки",
        },
        {
          title: "Подача",
          description: "Подаём заявление в суд без вашего участия",
        },
        {
          title: "Ведение дела",
          description: "Представляем ваши интересы на всех заседаниях",
        },
        {
          title: "Результат",
          description: "Получаем определение суда об освобождении от долгов",
        },
      ]}
    />
    </>
  );
}
