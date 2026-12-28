import { TarotCardData, TarotReading } from '../types/tarot';

/**
 * Chave local exclusiva do Tarot.
 * Nenhuma pergunta ou leitura é enviada ao servidor ou Firestore.
 */
export const TAROT_HISTORY_KEY = 'tarot_machine_history_v1';
const MAX_HISTORY_ITEMS = 25;

export function loadTarotHistory(): TarotReading[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TAROT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TarotReading =>
        item &&
        typeof item.id === 'string' &&
        typeof item.cardId === 'string' &&
        typeof item.cardName === 'string' &&
        (item.orientation === 'normal' || item.orientation === 'invertida') &&
        typeof item.createdAt === 'string'
    );
  } catch {
    return [];
  }
}

export function saveTarotHistory(readings: TarotReading[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      TAROT_HISTORY_KEY,
      JSON.stringify(readings.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Armazenamento cheio ou indisponível: ignora silenciosamente
  }
}

export function clearTarotHistoryStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TAROT_HISTORY_KEY);
  } catch {
    // Ignora silenciosamente
  }
}

export function formatTarotDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatTarotShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Vibração curta segura para celulares compatíveis. */
export function triggerTarotHaptic(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Navegador bloqueou ou não suporta
    }
  }
}

/** Quebra linhas respeitando largura máxima em um contexto Canvas 2D. */
function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines;
}

/** Desenha o recibo térmico em Canvas 2D para download ou compartilhamento em PNG. */
export async function renderReceiptToBlob(
  reading: TarotReading,
  card: TarotCardData
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const isReversed = reading.orientation === 'invertida';
  const keywords = isReversed ? card.keywordsReversed : card.keywordsNormal;
  const summary = isReversed
    ? card.receiptSummaryReversed
    : card.receiptSummaryNormal;

  const width = 720;
  const padX = 56;
  const contentW = width - padX * 2;
  const mono = '"JetBrains Mono", "Courier New", monospace';

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return null;

  type Block =
    | { kind: 'center'; text: string; font: string; color: string; gap: number }
    | { kind: 'label'; text: string; gap: number }
    | { kind: 'wrap'; lines: string[]; font: string; color: string; lh: number; gap: number }
    | { kind: 'divider'; gap: number }
    | { kind: 'kv'; key: string; value: string; gap: number };

  const blocks: Block[] = [
    { kind: 'center', text: '✦ MÁQUINA DE TAROT ✦', font: `700 28px ${mono}`, color: '#1f1610', gap: 14 },
    { kind: 'center', text: formatTarotDateTime(reading.createdAt), font: `400 18px ${mono}`, color: '#5c4b3c', gap: 18 },
    { kind: 'divider', gap: 22 },
  ];

  if (reading.question.trim()) {
    mCtx.font = `400 19px ${mono}`;
    blocks.push({ kind: 'label', text: 'PERGUNTA / INTENÇÃO', gap: 8 });
    blocks.push({
      kind: 'wrap',
      lines: wrapCanvasText(mCtx, `"${reading.question.trim()}"`, contentW),
      font: `italic 19px ${mono}`,
      color: '#2e2219',
      lh: 28,
      gap: 18,
    });
    blocks.push({ kind: 'divider', gap: 20 });
  }

  blocks.push({ kind: 'label', text: 'CARTA SORTEADA', gap: 10 });
  blocks.push({
    kind: 'center',
    text: card.name.toUpperCase(),
    font: `700 32px ${mono}`,
    color: '#231b1e',
    gap: 10,
  });
  blocks.push({
    kind: 'center',
    text: isReversed ? '[ INVERTIDA ]' : '[ NORMAL / DIREITA ]',
    font: `600 19px ${mono}`,
    color: isReversed ? '#a43b49' : '#395547',
    gap: 20,
  });

  blocks.push({ kind: 'kv', key: 'ARCANO', value: `${card.arcana}${card.suit ? ` · ${card.suit}` : ''}`, gap: 10 });
  blocks.push({ kind: 'kv', key: 'ELEMENTO', value: card.element, gap: 10 });
  if (card.astrology) {
    mCtx.font = `600 18px ${mono}`;
    blocks.push({ kind: 'kv', key: 'ASTROLOGIA', value: card.astrology, gap: 10 });
  }
  blocks.push({ kind: 'divider', gap: 20 });

  mCtx.font = `400 19px ${mono}`;
  blocks.push({ kind: 'label', text: 'PALAVRAS-CHAVE', gap: 8 });
  blocks.push({
    kind: 'wrap',
    lines: wrapCanvasText(mCtx, keywords.join(' · '), contentW),
    font: `600 19px ${mono}`,
    color: '#231b1e',
    lh: 28,
    gap: 18,
  });

  mCtx.font = `400 19px ${mono}`;
  blocks.push({ kind: 'label', text: 'INTERPRETAÇÃO RESUMIDA', gap: 8 });
  blocks.push({
    kind: 'wrap',
    lines: wrapCanvasText(mCtx, summary, contentW),
    font: `400 19px ${mono}`,
    color: '#302427',
    lh: 29,
    gap: 18,
  });

  mCtx.font = `400 19px ${mono}`;
  blocks.push({ kind: 'label', text: 'CONSELHO / REFLEXÃO', gap: 8 });
  blocks.push({
    kind: 'wrap',
    lines: wrapCanvasText(mCtx, card.advice, contentW),
    font: `500 19px ${mono}`,
    color: '#302427',
    lh: 29,
    gap: 20,
  });

  blocks.push({ kind: 'divider', gap: 22 });
  blocks.push({
    kind: 'center',
    text: 'Até a próxima consulta.',
    font: `600 20px ${mono}`,
    color: '#2f2225',
    gap: 12,
  });
  blocks.push({
    kind: 'center',
    text: 'Reflexão simbólica e entretenimento.',
    font: `400 15px ${mono}`,
    color: '#7b6365',
    gap: 10,
  });

  // Calcula altura total dinamicamente
  let totalH = 92; // margem superior + borda serrilhada
  for (const b of blocks) {
    if (b.kind === 'center') totalH += 34 + b.gap;
    else if (b.kind === 'label') totalH += 22 + b.gap;
    else if (b.kind === 'divider') totalH += 8 + b.gap;
    else if (b.kind === 'kv') totalH += 24 + b.gap;
    else totalH += b.lines.length * b.lh + b.gap;
  }
  totalH += 68;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Fundo rosa-pó suave estilo papel/tapete das referências
  ctx.fillStyle = '#ead6d7';
  ctx.fillRect(0, 0, width, totalH);

  // Recibo cream com borda superior e inferior serrilhadas
  const paperX = 28;
  const paperY = 28;
  const paperW = width - 56;
  const paperBottom = totalH - 36;
  const teeth = 26;
  const step = paperW / teeth;

  ctx.save();
  ctx.shadowColor = 'rgba(72,42,52,0.22)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;

  ctx.beginPath();
  ctx.moveTo(paperX, paperY + 10);
  for (let i = 0; i < teeth; i++) {
    ctx.lineTo(paperX + step * i + step / 2, paperY);
    ctx.lineTo(paperX + step * (i + 1), paperY + 10);
  }
  ctx.lineTo(paperX + paperW, paperBottom);
  for (let i = teeth; i > 0; i--) {
    ctx.lineTo(paperX + step * i - step / 2, paperBottom + 10);
    ctx.lineTo(paperX + step * (i - 1), paperBottom);
  }
  ctx.closePath();
  ctx.fillStyle = '#faf4e7';
  ctx.fill();
  ctx.restore();

  // Moldura pontilhada delicada de tinta
  ctx.strokeStyle = 'rgba(36,27,30,0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(paperX + 16, paperY + 24, paperW - 32, paperBottom - paperY - 38);

  // Renderiza o conteúdo
  let y = paperY + 62;
  for (const b of blocks) {
    if (b.kind === 'center') {
      ctx.font = b.font;
      ctx.fillStyle = b.color;
      ctx.textAlign = 'center';
      ctx.fillText(b.text, width / 2, y);
      y += 34 + b.gap;
    } else if (b.kind === 'label') {
      ctx.font = `700 15px ${mono}`;
      ctx.fillStyle = '#75614e';
      ctx.textAlign = 'left';
      ctx.fillText(b.text, padX, y);
      y += 22 + b.gap;
    } else if (b.kind === 'divider') {
      ctx.strokeStyle = '#c8b89d';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(width - padX, y);
      ctx.stroke();
      ctx.setLineDash([]);
      y += 8 + b.gap;
    } else if (b.kind === 'kv') {
      ctx.font = `700 17px ${mono}`;
      ctx.fillStyle = '#75614e';
      ctx.textAlign = 'left';
      ctx.fillText(b.key, padX, y);
      ctx.font = `600 17px ${mono}`;
      ctx.fillStyle = '#1f1610';
      ctx.textAlign = 'right';
      const val =
        b.value.length > 34 ? `${b.value.slice(0, 33)}…` : b.value;
      ctx.fillText(val, width - padX, y);
      y += 24 + b.gap;
    } else {
      ctx.font = b.font;
      ctx.fillStyle = b.color;
      ctx.textAlign = 'left';
      for (const line of b.lines) {
        ctx.fillText(line, padX, y);
        y += b.lh;
      }
      y += b.gap;
    }
  }

  return await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1)
  );
}

export async function downloadReceiptPNG(
  reading: TarotReading,
  card: TarotCardData
): Promise<boolean> {
  const blob = await renderReceiptToBlob(reading, card);
  if (!blob) return false;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = card.id.replace(/[^a-z0-9-]/gi, '-');
  a.href = url;
  a.download = `recibo-tarot-${slug}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export async function shareReceipt(
  reading: TarotReading,
  card: TarotCardData
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const orientationLabel =
    reading.orientation === 'invertida' ? 'Invertida' : 'Normal';
  const summary =
    reading.orientation === 'invertida'
      ? card.receiptSummaryReversed
      : card.receiptSummaryNormal;

  const text = `✦ Máquina de Tarot\n${card.name} (${orientationLabel})\n${summary}\nConselho: ${card.advice}`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const blob = await renderReceiptToBlob(reading, card);
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], `tarot-${card.id}.png`, {
          type: 'image/png',
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Tarot — ${card.name}`,
            text,
            files: [file],
          });
          return 'shared';
        }
      }
      await navigator.share({ title: `Tarot — ${card.name}`, text });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  const ok = await downloadReceiptPNG(reading, card);
  return ok ? 'downloaded' : 'cancelled';
}
