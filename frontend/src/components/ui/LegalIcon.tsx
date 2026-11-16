import icons from '@/lib/legal-icons.json';
const allowed = new Set<string>(icons);
export function LegalIcon({ name, size = 24, className = '' }: { name: string; size?: number; className?: string }) {
  const key = allowed.has(name) ? name : 'document';
  const url = `url("/images/legal/${key}.svg")`;
  return <span aria-hidden="true" className={`legal-icon ${className}`} style={{ width: size, height: size, maskImage: url, WebkitMaskImage: url }} />;
}
