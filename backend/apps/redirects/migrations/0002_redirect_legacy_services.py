from django.db import migrations


def redirect_legacy_services(apps, schema_editor):
    redirect = apps.get_model("redirects", "Redirect")
    redirect.objects.using(schema_editor.connection.alias).update_or_create(
        old_path="/yuridicheskie-uslugi",
        is_active=True,
        defaults={"new_path": "/services", "status_code": 301},
    )


class Migration(migrations.Migration):
    dependencies = [("redirects", "0001_initial")]
    # Preserve the public URL mapping if application code is rolled back.
    operations = [migrations.RunPython(redirect_legacy_services, migrations.RunPython.noop)]
