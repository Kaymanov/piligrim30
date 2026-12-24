export function BankruptcyOffer() {
  return (
    <>
      <div className="offer">
        <div>
          <small>Стоимость услуг</small>
          <strong>от 80 000 ₽</strong>
        </div>
        <div>При сумме долга<br />от 180 000 до 300 000 ₽</div>
      </div>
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
    </>
  );
}
