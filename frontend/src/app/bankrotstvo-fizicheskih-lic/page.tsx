import { StaticSchema } from "@/components/seo/JsonLd";
import { staticMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/templates/ManagedServicePage";

export const generateMetadata = staticMetadata("/bankrotstvo-fizicheskih-lic", {
  title: "Банкротство физических лиц в Астрахани под ключ",
  description:
    "Помощь юриста по банкротству физических лиц в Астрахани. Консультация, подготовка документов, сопровождение процедуры, реальные кейсы.",
});

export default function BankrotstvoPage() {
  return (
    <>
    <StaticSchema path="/bankrotstvo-fizicheskih-lic" />
    <ServicePage
      slug="bankrotstvo-fizicheskih-lic"
      title="Банкротство физических лиц"
      h1="Банкротство физических лиц в Астрахани"
      description="Разберём обязательства, подготовим документы и будем сопровождать процедуру освобождения от долгов. Объясним возможные действия и обстоятельства, которые нужно проверить."
      bankruptcy
      heroImage="/images/bankruptcy-consultation.webp"
      supportImage="/images/bankruptcy-property.webp"
      whenNeeded={[
        "Обязательства перед несколькими кредиторами",
        "Нет возможности платить по кредитам",
        "Есть просрочки более 3 месяцев",
        "Звонят коллекторы и угрожают",
        "Приставы арестовали счета или имущество",
        "Удерживают часть зарплаты",
      ]}
      steps={[
        {
          title: "Консультация",
          description: "Бесплатно оценим вашу ситуацию и расскажем о вариантах",
        },
        {
          title: "Сбор документов",
          description: "Поможем собрать все необходимые справки",
        },
        {
          title: "Подача заявления",
          description: "Подготовим и подадим заявление в арбитражный суд",
        },
        {
          title: "Процедура",
          description:
            "Сопровождаем на всех этапах: суды, кредиторы, управляющий",
        },
        {
          title: "Освобождение от долгов",
          description: "Получение определения суда об освобождении от долгов",
        },
        {
          title: "Завершение работы",
          description: "Разъясним результат и дальнейшие действия по вашему делу",
        },
      ]}
    />
    </>
  );
}
