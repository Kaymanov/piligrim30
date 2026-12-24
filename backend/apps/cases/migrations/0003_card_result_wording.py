from django.db import migrations


def update_wording(apps, schema_editor):
    cases = apps.get_model('cases', 'Case').objects.using(schema_editor.connection.alias)
    for slug, previous, replacement in (
        ('spisanie-dolga-780000', 'Долг списан полностью', 'Освобожден от долгов'),
        ('spisanie-dolga-450000', 'Долги списаны полностью', 'Освобожден от долгов'),
        ('spisanie-dolga-1200000', 'Долги списаны, жильё сохранено', 'Освобожден от долгов, жильё сохранено'),
    ):
        cases.filter(slug=slug, card_result=previous).update(card_result=replacement)


class Migration(migrations.Migration):
    dependencies = [('cases', '0002_case_cards')]
    operations = [migrations.RunPython(update_wording, migrations.RunPython.noop)]
