"""Prepare a source archive and guarded install manifest; never push or deploy."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[1]
PROTECTED = {'.git', '.next', 'node_modules', '.venv', 'venv', 'media', '__pycache__'}


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args])


def checksum(data):
    return hashlib.sha256(data).hexdigest()


def validate_path(name):
    path = Path(name)
    if path.is_absolute() or '..' in path.parts or any(part in PROTECTED for part in path.parts):
        raise ValueError(f'Protected release path: {name}')
    if path.name.startswith('.env') and path.name != '.env.example':
        raise ValueError(f'Environment file must not enter the release: {name}')
    if path.suffix in {'.sqlite3', '.dump', '.pem', '.key', '.log', '.pyc'}:
        raise ValueError(f'Private/generated file must not enter the release: {name}')
    source = ROOT / path
    if source.is_symlink() or not source.resolve().is_relative_to(ROOT):
        raise ValueError(f'Symlink/escaping release path: {name}')
    return source


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-ref', required=True, help='Inspected VPS commit before installing this release')
    parser.add_argument('--output', required=True, type=Path, help='New directory outside the repository')
    args = parser.parse_args()
    output = args.output.resolve()
    if output.is_relative_to(ROOT):
        raise ValueError('Release output must be outside the repository')
    base = git('rev-parse', '--verify', args.base_ref + '^{commit}').decode().strip()
    base_names = set(git('ls-tree', '-r', '--name-only', '-z', base).decode().strip('\0').split('\0'))
    names = sorted(set(git('ls-files', '--cached', '--others', '--exclude-standard', '-z').decode().strip('\0').split('\0')))
    files = {}
    manifest = {}
    for name in names:
        source = validate_path(name)
        before = git('show', f'{base}:{name}') if name in base_names else None
        data = source.read_bytes() if source.exists() else None
        if data is not None:
            if len(data) >= 95 * 1024 * 1024:
                raise ValueError(f'File exceeds GitHub source limit: {name}')
            if re.search(rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bsk-[A-Za-z0-9_-]{32,}', data):
                raise ValueError(f'Potential credential in source: {name}; inspect without printing its value')
            files[name] = data
        entry = {'before': checksum(before) if before is not None else None,
                 'after': checksum(data) if data is not None else None}
        if entry['before'] != entry['after']:
            manifest[name] = entry
    # Include explicitly removed tracked paths in the guarded install plan.
    for name in sorted(base_names - set(names)):
        validate_path(name)
        manifest[name] = {'before': checksum(git('show', f'{base}:{name}')), 'after': None}

    output.mkdir(parents=True, exist_ok=False)
    archive = output / 'source.tar.gz'
    with tarfile.open(archive, 'w:gz') as tar:
        for name, data in files.items():
            info = tarfile.TarInfo(name)
            info.size = len(data)
            info.mode = (ROOT / name).stat().st_mode & 0o777
            tar.addfile(info, io.BytesIO(data))
    (output / 'manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n')
    (output / 'release-info.json').write_text(json.dumps({
        'base_commit': base, 'head_commit': git('rev-parse', 'HEAD').decode().strip(),
        'branch': git('branch', '--show-current').decode().strip(),
        'source_files': len(files), 'changed_paths': len(manifest),
        'target': 'https://test.piligrim30.ru',
        'working_tree_changes': bool(git('status', '--porcelain')),
    }, indent=2) + '\n')
    artifacts = ('source.tar.gz', 'manifest.json', 'release-info.json')
    (output / 'SHA256SUMS').write_text(''.join(
        f'{checksum((output / name).read_bytes())}  {name}\n' for name in artifacts))
    print(json.dumps({'output': str(output), 'source_files': len(files), 'changed_paths': len(manifest),
                      'archive_bytes': archive.stat().st_size, 'base_commit': base}, indent=2))


if __name__ == '__main__':
    main()
