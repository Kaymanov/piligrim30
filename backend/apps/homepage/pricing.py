"""Approved service fees by the debt range selected in the questionnaire."""

DEBT_RANGES = (
    ('under180', 'Менее 180 000 ₽', None, False),
    ('180to300', '180 000 — 300 000 ₽', 80_000, False),
    ('301to400', '301 000 — 400 000 ₽', 90_000, False),
    ('401to500', '401 000 — 500 000 ₽', 100_000, False),
    ('501to800', '501 000 — 800 000 ₽', 110_000, False),
    ('801to1000', '801 000 — 1 000 000 ₽', 120_000, False),
    ('1001to2000', '1 001 000 — 2 000 000 ₽', 140_000, False),
    ('over2000', 'Свыше 2 000 000 ₽', 150_000, True),
)
DEBT_OPTIONS = [(code, label) for code, label, _, _ in DEBT_RANGES]
LEGACY_DEBT_CODES = {'under300', '300to500', '500to1000', 'over1000'}


def service_price(debt_code):
    for code, _, amount, minimum in DEBT_RANGES:
        if code == debt_code:
            return {'amount_rub': amount, 'minimum': minimum}
    # Historical broad ranges do not identify an approved fee precisely.
    return None
