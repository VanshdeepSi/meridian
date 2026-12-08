import { BracketState, computeRoundRobinStandings, getBracketChampion } from './bracketEngine';

function triggerPngDownload(canvas: HTMLCanvasElement, filename: string): void {
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function downloadBracketPng(bracket: BracketState): void {
  const canvas = document.createElement('canvas');
  const w = 1600;
  const h = bracket.format === 'ko-16' ? 1120 : 920;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep obsidian editorial background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#070A10');
  bg.addColorStop(1, '#0F1624');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle top accent hairline
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(64, 56, 48, 2);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`MERIDIAN BRACKET  ·  ${bracket.sport.toUpperCase()}`, 128, 62);

  ctx.fillStyle = '#FAF8F4';
  ctx.font = '400 58px "Instrument Serif", Georgia, serif';
  ctx.fillText(bracket.title || 'Tournament Bracket', 64, 128);

  const champ = getBracketChampion(bracket);
  if (champ) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F59E0B';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('CHAMPION', w - 64, 72);
    ctx.fillStyle = '#FAF8F4';
    ctx.font = '400 42px "Instrument Serif", Georgia, serif';
    ctx.fillText(champ, w - 64, 122);
    ctx.textAlign = 'left';
  }

  // Hairline rule under header
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(64, 158);
  ctx.lineTo(w - 64, 158);
  ctx.stroke();

  if (bracket.format === 'rr-4') {
    const standings = computeRoundRobinStandings(bracket);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('STANDINGS', 64, 210);

    let y = 260;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('TEAM', 64, y);
    ctx.fillText('P    W    D    L    DIFF    PTS', 480, y);

    for (const row of standings) {
      y += 58;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(64, y - 34);
      ctx.lineTo(780, y - 34);
      ctx.stroke();

      ctx.fillStyle = '#FAF8F4';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(row.team.slice(0, 22), 64, y);
      ctx.fillStyle = '#F59E0B';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(
        `${String(row.played).padEnd(5)}${String(row.won).padEnd(5)}${String(row.drawn).padEnd(5)}${String(row.lost).padEnd(5)}${String(row.diff >= 0 ? `+${row.diff}` : row.diff).padEnd(8)}${row.points}`,
        480,
        y
      );
    }

    ctx.fillStyle = '#38BDF8';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('MATCH SCHEDULE & RESULTS', 860, 210);

    let fy = 260;
    for (const m of bracket.matches) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillText(m.roundLabel.toUpperCase(), 860, fy);

      ctx.fillStyle = '#FAF8F4';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      const sA = m.scoreA || '–';
      const sB = m.scoreB || '–';
      ctx.fillText(`${m.teamA}   ${sA} — ${sB}   ${m.teamB}`, 860, fy + 34);
      fy += 96;
    }
  } else {
    const roundsMap = new Map<number, typeof bracket.matches>();
    for (const m of bracket.matches) {
      const arr = roundsMap.get(m.roundIndex) ?? [];
      arr.push(m);
      roundsMap.set(m.roundIndex, arr);
    }
    const totalRounds = roundsMap.size;
    const colW = (w - 128) / Math.max(1, totalRounds);
    const bodyTop = 215;
    const bodyH = h - bodyTop - 90;

    for (let r = 0; r < totalRounds; r++) {
      const roundMatches = roundsMap.get(r) ?? [];
      const x = 64 + r * colW;

      ctx.fillStyle = r === totalRounds - 1 ? '#F59E0B' : '#38BDF8';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText((roundMatches[0]?.roundLabel || `Round ${r + 1}`).toUpperCase(), x, 196);

      const stepY = bodyH / Math.max(1, roundMatches.length);
      roundMatches.forEach((m, idx) => {
        const cy = bodyTop + stepY * (idx + 0.5);
        const boxW = colW - 36;
        const rowH = 34;

        // Hairline connector bracket
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, cy);
        ctx.lineTo(x + boxW, cy);
        ctx.stroke();

        // Team A (above line)
        ctx.fillStyle = m.winner === m.teamA ? '#F59E0B' : '#F8FAFC';
        ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(m.teamA.slice(0, 18), x, cy - 10);
        ctx.textAlign = 'right';
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(m.scoreA || '–', x + boxW - 4, cy - 10);
        ctx.textAlign = 'left';

        // Team B (below line)
        ctx.fillStyle = m.winner === m.teamB ? '#F59E0B' : '#CBD5E1';
        ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(m.teamB.slice(0, 18), x, cy + rowH - 8);
        ctx.textAlign = 'right';
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(m.scoreB || '–', x + boxW - 4, cy + rowH - 8);
        ctx.textAlign = 'left';
      });
    }
  }

  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = '400 14px "JetBrains Mono", monospace';
  ctx.fillText(`MERIDIAN.VANSHDEEPSB.WORKERS.DEV  ·  EXPORTED ${new Date().toLocaleDateString()}`, 64, h - 36);

  triggerPngDownload(canvas, 'meridian-bracket.png');
}

export interface PickCardItem {
  league: string;
  fixture: string;
  pickedWinner: string;
  predictedScore: string;
  statusLabel: string; // 'Open' | 'Exact Score' | 'Correct' | 'Missed'
}

export function downloadPickCardPng(
  picks: PickCardItem[],
  stats: { accuracy: number; correct: number; settled: number; streak: number }
): void {
  const canvas = document.createElement('canvas');
  const w = 1080;
  const h = Math.max(880, 420 + picks.length * 104);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#070A10');
  bg.addColorStop(1, '#101828');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(72, 64, 42, 2);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('MERIDIAN  ·  MATCHDAY PICK CARD', 130, 70);

  ctx.fillStyle = '#FAF8F4';
  ctx.font = '400 62px "Instrument Serif", Georgia, serif';
  ctx.fillText('Matchday Predictions', 72, 146);

  // Accuracy summary line
  ctx.fillStyle = '#F59E0B';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  const statText =
    stats.settled > 0
      ? `ACCURACY ${stats.accuracy}%   ·   ${stats.correct}/${stats.settled} CORRECT   ·   STREAK ${stats.streak}`
      : `${picks.length} LOCKED PICKS   ·   AWAITING KICKOFF`;
  ctx.fillText(statText, 72, 198);

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(72, 232);
  ctx.lineTo(w - 72, 232);
  ctx.stroke();

  let y = 290;
  if (picks.length === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('No picks locked yet.', 72, y);
  } else {
    for (const p of picks.slice(0, 10)) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillText(p.league.toUpperCase(), 72, y);

      ctx.fillStyle = '#FAF8F4';
      ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(p.fixture, 72, y + 34);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.statusLabel === 'Missed' ? '#94A3B8' : '#38BDF8';
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText(`${p.pickedWinner}${p.predictedScore ? ` (${p.predictedScore})` : ''}`, w - 72, y + 26);

      ctx.fillStyle =
        p.statusLabel === 'Exact Score' || p.statusLabel === 'Correct'
          ? '#F59E0B'
          : 'rgba(255,255,255,0.45)';
      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillText(p.statusLabel.toUpperCase(), w - 72, y + 50);
      ctx.textAlign = 'left';

      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.moveTo(72, y + 72);
      ctx.lineTo(w - 72, y + 72);
      ctx.stroke();

      y += 104;
    }
  }

  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = '400 14px "JetBrains Mono", monospace';
  ctx.fillText(`MERIDIAN.VANSHDEEPSB.WORKERS.DEV  ·  ${new Date().toLocaleDateString()}`, 72, h - 42);

  triggerPngDownload(canvas, 'meridian-matchday-picks.png');
}
