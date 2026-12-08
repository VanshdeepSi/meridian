import React, { useMemo, useState } from 'react';
import { AtlasSportId, SPORT_SPECS, SportSpec } from '../../data/meridianData';

interface OriginsChapterProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

const SportBlueprintSvg: React.FC<{ sport: SportSpec; unit: 'metric' | 'imperial' }> = ({
  sport,
  unit,
}) => {
  const [l1, l2, l3] = sport.diagramLabels[unit];
  const stroke = 'rgba(23,20,17,0.72)';
  const faint = 'rgba(23,20,17,0.22)';
  const accent = '#C46326';

  return (
    <div className="py-2">
      <svg
        viewBox="0 0 360 156"
        className="w-full max-w-[380px]"
        fill="none"
        aria-label={`${sport.name} pitch diagram`}
      >
        {sport.id === 'football' && (
          <>
            <rect x="28" y="18" width="304" height="118" stroke={stroke} strokeWidth="1.2" />
            <line x1="180" y1="18" x2="180" y2="136" stroke={stroke} strokeWidth="1" />
            <circle cx="180" cy="77" r="22" stroke={stroke} strokeWidth="1" />
            <circle cx="180" cy="77" r="1.8" fill={accent} />
            <rect x="28" y="42" width="44" height="70" stroke={stroke} strokeWidth="1" />
            <rect x="288" y="42" width="44" height="70" stroke={stroke} strokeWidth="1" />
            <rect x="28" y="59" width="16" height="36" stroke={faint} strokeWidth="1" />
            <rect x="316" y="59" width="16" height="36" stroke={faint} strokeWidth="1" />
          </>
        )}

        {sport.id === 'cricket' && (
          <>
            <ellipse cx="180" cy="78" rx="146" ry="62" stroke={stroke} strokeWidth="1.2" />
            <ellipse
              cx="180"
              cy="78"
              rx="86"
              ry="38"
              stroke={stroke}
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <rect x="172" y="52" width="16" height="52" stroke={accent} strokeWidth="1.2" />
            <line x1="168" y1="60" x2="192" y2="60" stroke={stroke} strokeWidth="1" />
            <line x1="168" y1="96" x2="192" y2="96" stroke={stroke} strokeWidth="1" />
          </>
        )}

        {sport.id === 'basketball' && (
          <>
            <rect x="28" y="20" width="304" height="116" stroke={stroke} strokeWidth="1.2" />
            <line x1="180" y1="20" x2="180" y2="136" stroke={stroke} strokeWidth="1" />
            <circle cx="180" cy="78" r="18" stroke={stroke} strokeWidth="1" />
            <rect x="28" y="54" width="56" height="48" stroke={stroke} strokeWidth="1" />
            <rect x="276" y="54" width="56" height="48" stroke={stroke} strokeWidth="1" />
            <path d="M 28 32 A 58 58 0 0 1 28 124" stroke={accent} strokeWidth="1.1" />
            <path d="M 332 32 A 58 58 0 0 0 332 124" stroke={accent} strokeWidth="1.1" />
          </>
        )}

        {sport.id === 'wrestling' && (
          <>
            <rect x="116" y="14" width="128" height="128" stroke={faint} strokeWidth="1.1" />
            <circle cx="180" cy="78" r="52" stroke={stroke} strokeWidth="1.2" />
            <circle cx="180" cy="78" r="42" stroke={accent} strokeWidth="1.2" strokeDasharray="5 3" />
            <circle cx="180" cy="78" r="10" stroke={stroke} strokeWidth="1" />
          </>
        )}

        {sport.id === 'athletics' && (
          <>
            {[0, 5, 10, 15].map((off, idx) => (
              <rect
                key={off}
                x={34 + off}
                y={22 + off}
                width={292 - off * 2}
                height={112 - off * 2}
                rx={56 - off}
                stroke={idx === 0 || idx === 3 ? stroke : faint}
                strokeWidth={idx === 0 ? '1.2' : '0.8'}
              />
            ))}
            <line x1="180" y1="22" x2="180" y2="37" stroke={accent} strokeWidth="1.4" />
          </>
        )}

        {sport.id === 'chess' && (
          <>
            <rect x="116" y="14" width="128" height="128" stroke={stroke} strokeWidth="1.2" />
            {Array.from({ length: 8 }).map((_, row) =>
              Array.from({ length: 8 }).map((__, col) =>
                (row + col) % 2 === 1 ? (
                  <rect
                    key={`${row}-${col}`}
                    x={116 + col * 16}
                    y={14 + row * 16}
                    width="16"
                    height="16"
                    fill="rgba(23,20,17,0.14)"
                  />
                ) : null
              )
            )}
          </>
        )}

        <text
          x="180"
          y="152"
          textAnchor="middle"
          fill="#9A4E1C"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          {l1} · {l2} · {l3}
        </text>
      </svg>
    </div>
  );
};

export const OriginsChapter: React.FC<OriginsChapterProps> = ({
  focusMode,
  onToggleFocusMode,
}) => {
  const [sportId, setSportId] = useState<AtlasSportId>('football');
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');

  const spec = useMemo(
    () => SPORT_SPECS.find((s) => s.id === sportId) ?? SPORT_SPECS[0],
    [sportId]
  );

  return (
    <article id="chapter-origins" className="text-[#171411]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#9A4E1C]/90 uppercase">
          01 · Sports Atlas
        </p>
        <div className="flex items-center gap-3 text-[11px]">
          <button
            type="button"
            onClick={() => setUnit('metric')}
            className={`font-mono-telemetry ${
              unit === 'metric'
                ? 'font-semibold text-[#171411] underline underline-offset-4'
                : 'text-[#171411]/45 hover:text-[#171411]'
            }`}
          >
            m
          </button>
          <button
            type="button"
            onClick={() => setUnit('imperial')}
            className={`font-mono-telemetry ${
              unit === 'imperial'
                ? 'font-semibold text-[#171411] underline underline-offset-4'
                : 'text-[#171411]/45 hover:text-[#171411]'
            }`}
          >
            ft
          </button>
          <span className="text-[#171411]/25" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onToggleFocusMode}
            className="font-ui whitespace-nowrap border-b border-[#171411]/40 pb-0.5 text-[#171411]/80 hover:border-[#C46326] hover:text-[#9A4E1C]"
          >
            {focusMode ? '3D View' : 'Focus Mode ↗'}
          </button>
        </div>
      </div>

      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#171411]">
        Fields, courts &amp; <em className="italic">official rules</em>.
      </h2>

      {/* Inline Sport Selector */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#171411]/12 pb-2.5">
        {SPORT_SPECS.map((s) => {
          const active = s.id === spec.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSportId(s.id)}
              className={`font-ui relative pb-0.5 text-[12.5px] transition-opacity ${
                active
                  ? 'font-semibold text-[#171411] opacity-100'
                  : 'text-[#171411] opacity-45 hover:opacity-85'
              }`}
            >
              {s.name}
              {active && (
                <span className="absolute right-0 -bottom-[11px] left-0 h-[1.5px] bg-[#C46326]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Responsive 1-col spatial / 2-col Focus Mode Grid */}
      <div className={`mt-4 gap-8 ${focusMode ? 'grid md:grid-cols-[1fr_1.15fr]' : 'space-y-3'}`}>
        <div>
          <p className="font-mono-telemetry text-[10px] tracking-[0.14em] text-[#9A4E1C] uppercase">
            {spec.governingBody}
          </p>
          <SportBlueprintSvg sport={spec} unit={unit} />
        </div>

        <div className="divide-y divide-[#171411]/12 border-t border-[#171411]/12">
          <div className="py-2.5">
            <span className="font-mono-telemetry block text-[10px] text-[#171411]/50 uppercase">
              Playing Area
            </span>
            <span className="font-ui mt-0.5 block text-[13px] font-medium text-[#171411]">
              {unit === 'metric' ? spec.dimensionsMetric : spec.dimensionsImperial}
            </span>
          </div>
          <div className="py-2.5">
            <span className="font-mono-telemetry block text-[10px] text-[#171411]/50 uppercase">
              Key Markings
            </span>
            <span className="font-ui mt-0.5 block text-[12.5px] text-[#171411]/80">
              {unit === 'metric' ? spec.keyMarkMetric : spec.keyMarkImperial}
            </span>
          </div>
          <div className="py-2.5">
            <span className="font-mono-telemetry block text-[10px] text-[#171411]/50 uppercase">
              Match Duration
            </span>
            <span className="font-ui mt-0.5 block text-[12.5px] text-[#171411]/80">
              {spec.duration}
            </span>
          </div>
          <div className="py-2.5">
            <span className="font-mono-telemetry block text-[10px] text-[#171411]/50 uppercase">
              Scoring &amp; Tiebreak
            </span>
            <span className="font-ui mt-0.5 block text-[12.5px] leading-[1.5] text-[#171411]/80">
              {spec.scoringRules} {spec.tiebreak}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
