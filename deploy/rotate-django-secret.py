"""Prepare a new Django key on the VPS without printing either secret.

Default: read-only. Apply only during the reviewed deployment after a backup.
"""
import argparse
from datetime import datetime, timezone
import os
from pathlib import Path
import re
import secrets
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--env-file', type=Path, required=True)
    parser.add_argument('--backup-root', type=Path)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    if args.env_file.is_symlink() or args.env_file.name != '.env':
        raise ValueError('Use the regular LIVE .env file, not a symlink or example')
    env_file = args.env_file.resolve(strict=True)
    original = env_file.read_text()
    pattern = re.compile(r'^[ \t]*(?:export[ \t]+)?DJANGO_SECRET_KEY[ \t]*=.*$', re.M)
    if len(pattern.findall(original)) > 1:
        raise ValueError('Multiple Django key definitions: review the environment file first')
    if not args.apply:
        print('DRY RUN: a new key would replace DJANGO_SECRET_KEY only; no values printed or files changed.')
        return
    if not args.backup_root:
        raise ValueError('--backup-root outside the project is required for --apply')
    root = args.backup_root.resolve(strict=True)
    if root.is_relative_to(env_file.parent):
        raise ValueError('Backup root must be outside the LIVE project')
    backup = root / ('secret-rotation-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ'))
    backup.mkdir(mode=0o700)
    saved = backup / '.env.before-rotation'
    saved.write_text(original)
    saved.chmod(0o600)
    replacement = 'DJANGO_SECRET_KEY=' + secrets.token_urlsafe(64)
    updated = pattern.sub(lambda match: replacement, original) if pattern.search(original) else original.rstrip('\n') + '\n' + replacement + '\n'
    with tempfile.NamedTemporaryFile(mode='w', dir=env_file.parent, prefix='.env.rotation-', delete=False) as stream:
        stream.write(updated)
        stream.flush()
        os.fsync(stream.fileno())
        temporary = Path(stream.name)
    temporary.chmod(0o600)
    if os.geteuid() == 0:
        owner = env_file.stat()
        os.chown(temporary, owner.st_uid, owner.st_gid)
    temporary.replace(env_file)
    print(f'Django key rotated. Private backup: {backup}. Recreate application containers; existing logins may expire.')


if __name__ == '__main__':
    main()
