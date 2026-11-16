from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


class SecretRotationTests(unittest.TestCase):
    def test_default_is_read_only_and_apply_preserves_other_environment_values(self):
        script = Path(__file__).with_name('rotate-django-secret.py')
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'live').mkdir()
            (root / 'backups').mkdir()
            env = root / 'live/.env'
            original = 'DJANGO_SECRET_KEY=old-test-key\nEMAIL_HOST_PASSWORD=keep-test-fixture\nSITE_URL=https://test.piligrim30.ru\n'
            env.write_text(original)
            command = [sys.executable, str(script), '--env-file', str(env)]
            subprocess.run(command, check=True, capture_output=True)
            self.assertEqual(env.read_text(), original)
            result = subprocess.run(command + ['--backup-root', str(root / 'backups'), '--apply'], check=True, capture_output=True, text=True)
            updated = env.read_text()
            self.assertIn('EMAIL_HOST_PASSWORD=keep-test-fixture', updated)
            self.assertIn('SITE_URL=https://test.piligrim30.ru', updated)
            self.assertNotIn('old-test-key', updated)
            self.assertNotIn('DJANGO_SECRET_KEY=', result.stdout)
            self.assertEqual(env.stat().st_mode & 0o777, 0o600)
            self.assertEqual(next((root / 'backups').glob('*/.env.before-rotation')).read_text(), original)


if __name__ == '__main__':
    unittest.main()
