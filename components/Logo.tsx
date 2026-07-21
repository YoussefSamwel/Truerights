import Link from 'next/link';
import { COMPANY_NAME } from '@/lib/constants';

/**
 * TrueRights brand mark.
 *
 * Geometry: a heraldic shield (protection / advocacy) enclosing a classical
 * column reduced to capital, shaft and base (the courthouse / rule of law).
 * Drawn on a 64x64 grid so it stays legible down to 16px.
 */

type Tone = 'brand' | 'inverse';

const TONES: Record<Tone, { shield: string; column: string; flute: string; word: string; tagline: string }> = {
  // Navy shield, gold column — for light surfaces.
  brand: {
    shield: '#1E3A8A',
    column: '#F4B740',
    flute: '#1E3A8A',
    word: 'text-blue-900',
    tagline: 'text-blue-900/55',
  },
  // Gold shield, navy column — for navy / slate surfaces.
  inverse: {
    shield: '#F4B740',
    column: '#0B1E4B',
    flute: '#F4B740',
    word: 'text-white',
    tagline: 'text-white/55',
  },
};

const SHIELD_PATH =
  'M11 4h42a5 5 0 0 1 5 5v21.9c0 15.7-10.4 27.3-26 31.1C16.4 58.2 6 46.6 6 30.9V9a5 5 0 0 1 5-5Z';

export function LogoMark({
  size = 40,
  tone = 'brand',
  detail = true,
  className = '',
}: {
  size?: number;
  tone?: Tone;
  /** Fluting in the column shaft — drop it below ~24px, it turns to mud. */
  detail?: boolean;
  className?: string;
}) {
  const c = TONES[tone];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${COMPANY_NAME} logo`}
      className={className}
    >
      <path d={SHIELD_PATH} fill={c.shield} />
      <g fill={c.column}>
        <rect x="20" y="17.2" width="24" height="5" rx="1.8" />
        <rect x="28.4" y="22.2" width="7.2" height="17.6" />
        <rect x="20" y="39.8" width="24" height="5" rx="1.8" />
      </g>
      {detail && (
        <g fill={c.flute} opacity="0.35">
          <rect x="30.3" y="23.5" width="0.75" height="15" />
          <rect x="32.95" y="23.5" width="0.75" height="15" />
        </g>
      )}
    </svg>
  );
}

/** Wordmark: weight contrast rather than a wall of black caps. */
function Wordmark({ tone, className = '' }: { tone: Tone; className?: string }) {
  return (
    <span className={`${TONES[tone].word} tracking-tight leading-none whitespace-nowrap ${className}`}>
      <span className="font-extrabold">True</span>
      <span className="font-normal">Rights</span>
    </span>
  );
}

export default function Logo({
  tone = 'brand',
  size = 40,
  tagline,
  href = '/',
  className = '',
  markClassName = '',
  wordmarkClassName = 'text-2xl',
  taglineClassName = '',
}: {
  tone?: Tone;
  /** Base mark size in px. Height/width utilities in `markClassName` override it. */
  size?: number;
  /** Small caps line under the wordmark. Omit for a bare lockup. */
  tagline?: string;
  /** Pass null to render a plain (non-linked) lockup. */
  href?: string | null;
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  taglineClassName?: string;
}) {
  const lockup = (
    <>
      <LogoMark
        size={size}
        tone={tone}
        detail={size >= 24}
        className={`flex-shrink-0 ${markClassName}`}
      />
      <span className="flex flex-col justify-center gap-1">
        <Wordmark tone={tone} className={wordmarkClassName} />
        {tagline && (
          <span
            className={`${TONES[tone].tagline} text-[9px] font-semibold uppercase leading-none tracking-[0.14em] ${taglineClassName}`}
          >
            {tagline}
          </span>
        )}
      </span>
    </>
  );

  const classes = `flex items-center gap-2.5 select-none ${className}`;

  if (href === null) return <span className={classes}>{lockup}</span>;

  return (
    <Link href={href} className={`${classes} group`} aria-label={`${COMPANY_NAME} — home`}>
      {lockup}
    </Link>
  );
}
