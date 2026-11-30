import { useId } from 'react';
import { cn } from '@/components/ui/cn';
import { ICON_PATHS, ICON_VIEWBOX, WORD_PATHS, WORD_RATIO, WORD_VIEWBOX, type BrandPath } from './paths';

/**
 * Logo officiel Brix (dossier « Identité Visuelle »), recoloré aux tons Halo le 30/11/2026.
 * Règle : partout, le mot « Brix » seul (BrandLogo). Le B (contour, deux traits, coche)
 * ne sert que d'icône d'app : tuile Aube (BrandTile) ou marque seule (BrandSymbol).
 * Ne jamais redessiner les tracés (src/components/brand/paths.ts), seulement les couleurs.
 */
export { ICON_VIEWBOX as B_VIEWBOX };

const AUBE = ['#6d28d9', '#d946ef', '#fb923c'];

function Paths({ list, fill }: { list: BrandPath[]; fill: string }) {
  return (
    <>
      {list.map((p, i) => (
        <path key={i} d={p.d} fill={fill} fillRule={p.evenodd ? 'evenodd' : undefined} clipRule={p.evenodd ? 'evenodd' : undefined} />
      ))}
    </>
  );
}

/** Le B seul, en aplat (blanc, encre ou violet). */
export function BrandSymbol({ className, color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox={ICON_VIEWBOX} className={className} aria-hidden>
      <Paths list={ICON_PATHS} fill={color} />
    </svg>
  );
}

/** Tuile Aube (icône d'app) : dégradé violet → magenta → pêche, B officiel en blanc. */
export function BrandTile({ size = 32, className, animated = false }: { size?: number; className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn('shrink-0', animated && 'brand-tile-anim', className)}
      role="img"
      aria-label="Brix"
    >
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={AUBE[0]} />
          <stop offset=".62" stopColor={AUBE[1]} />
          <stop offset="1" stopColor={AUBE[2]} />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="24" fill={`url(#g${id})`} />
      <rect width="100" height="100" rx="24" fill={`url(#s${id})`} />
      {/* B à 56 % de la hauteur, très légèrement décalé à gauche (sa panse droite pèse plus). */}
      <svg x="24.9" y="22" width="47.8" height="56" viewBox={ICON_VIEWBOX}>
        <Paths list={ICON_PATHS} fill="#fff" />
      </svg>
    </svg>
  );
}

/**
 * Le mot « Brix » officiel, seul. size = hauteur des capitales en px.
 * tone : 'aube' (dégradé, par défaut), 'ink' (encre) ou 'white'.
 */
export function BrandLogo({
  size = 28,
  className,
  tone = 'aube',
}: {
  size?: number;
  className?: string;
  tone?: 'aube' | 'ink' | 'white';
  /** Ancien paramètre, sans effet : le mot n'est plus accompagné de la tuile. */
  stacked?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const h = Math.round(size * 0.78);
  const fill = tone === 'aube' ? `url(#w${id})` : tone === 'white' ? '#fff' : '#14112b';
  return (
    <svg
      viewBox={WORD_VIEWBOX}
      height={h}
      width={Math.round(h * WORD_RATIO)}
      className={cn('shrink-0 select-none', className)}
      role="img"
      aria-label="Brix"
    >
      {tone === 'aube' && (
        <defs>
          <linearGradient id={`w${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1641" y2="636">
            <stop offset="0" stopColor={AUBE[0]} />
            <stop offset=".62" stopColor={AUBE[1]} />
            <stop offset="1" stopColor={AUBE[2]} />
          </linearGradient>
        </defs>
      )}
      <Paths list={WORD_PATHS} fill={fill} />
    </svg>
  );
}

// Compatibilité avec les anciens appels.
export function Wordmark({ className }: { className?: string }) {
  return <BrandLogo size={24} className={className?.replace(/\bh-\S+/g, '')} />;
}
export function LogoIcon({ className }: { className?: string }) {
  const m = className?.match(/h-(\d+)/);
  const size = m ? +m[1] * 4 : 32;
  return <BrandTile size={size} className={className?.replace(/\b[hw]-\S+/g, '')} />;
}
