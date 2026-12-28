export interface StarPoint {
  day: number; // 1..31
  date: string; // YYYY-MM-DD
  x: number; // 0..100 (coordenadas SVG viewBox 0 0 100 62)
  y: number; // 0..62
  radius: number;
}

const CONSTELLATION_NAMES = [
  'Constelação da Xícara',
  'Constelação do Envelope',
  'Constelação da Camélia',
  'Constelação da Chave',
  'Constelação do Cisne',
  'Constelação da Lanterna',
  'Constelação do Tinteiro',
  'Constelação do Laço',
  'Constelação da Concha',
  'Constelação da Carta',
  'Constelação da Rosa',
  'Constelação do Compasso',
];

const CONSTELLATION_SUBTITLES = [
  'um céu de pausas mornas e pequenos começos',
  'memórias dobradas com cuidado em papel creme',
  'pétalas silenciosas que abrem no seu tempo',
  'portas leves guardadas por estrelas antigas',
  'linhas calmas espelhadas no lago da noite',
  'luz gentil para guiar seus próximos passos',
  'notas à mão preservadas entre astros',
  'detalhes doces amarrados pelo mês inteiro',
  'ecos quietos de dias vividos com calma',
  'pequenos presságios que viraram lembrança',
  'flores em tinta desenhadas no firmamento',
  'caminhos livres sob o céu de Brasília',
];

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

/** PRNG determinístico simples (Mulberry32) baseado em ano + mês. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getMonthLabelPT(year: number, monthIndex: number): string {
  return `${MONTH_NAMES_PT[monthIndex] ?? ''} de ${year}`;
}

export function getMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getConstellationInfo(year: number, monthIndex: number): {
  name: string;
  subtitle: string;
} {
  const idx = Math.abs(year * 12 + monthIndex) % CONSTELLATION_NAMES.length;
  return {
    name: CONSTELLATION_NAMES[idx],
    subtitle: CONSTELLATION_SUBTITLES[idx],
  };
}

/**
 * Gera posições fixas e bem distribuídas para cada dia do mês dentro de
 * um viewBox de 100×62, evitando a região superior esquerda da lua decorativa.
 */
export function generateMonthStars(year: number, monthIndex: number): StarPoint[] {
  const days = getDaysInMonth(year, monthIndex);
  const seed = year * 1009 + (monthIndex + 1) * 97 + 13;
  const rand = seededRandom(seed);

  // Variação angular/radial sutil para que cada mês tenha uma silhueta distinta
  const basePhase = rand() * Math.PI * 2;
  const curveAmp = 4 + rand() * 8;
  const tilt = (rand() - 0.5) * 0.35;

  const stars: StarPoint[] = [];

  for (let day = 1; day <= days; day++) {
    const t = (day - 1) / Math.max(days - 1, 1);

    // Espiral / arco poético com espaçamento orgânico e sem sobreposição excessiva
    const colWave = 9 + t * 82;
    const rowWave =
      31 +
      Math.sin(t * Math.PI * (2 + (monthIndex % 2)) + basePhase) * (12 + (rand() - 0.5) * curveAmp) +
      (t - 0.5) * 14 * tilt;

    let x = colWave + (rand() - 0.5) * 7.5;
    let y = rowWave + (rand() - 0.5) * 11;

    // Mantém margem confortável dentro da moldura
    x = Math.max(7, Math.min(93, x));
    y = Math.max(9, Math.min(54, y));

    // Afasta levemente da lua no canto superior esquerdo (x < 18, y < 19)
    if (x < 18 && y < 19) {
      y = 22 + rand() * 8;
      x = Math.max(12, x);
    }

    // Evita colisões muito próximas com estrelas anteriores
    for (let tries = 0; tries < 10; tries++) {
      const tooClose = stars.some((s) => Math.hypot(s.x - x, s.y - y) < 6.4);
      if (!tooClose) break;
      x = Math.max(7, Math.min(93, x + (rand() - 0.5) * 12));
      y = Math.max(9, Math.min(54, y + (rand() - 0.5) * 14));
      if (x < 18 && y < 19) y = 24;
    }

    const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    stars.push({
      day,
      date,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      radius: Number((1.15 + rand() * 0.65).toFixed(2)),
    });
  }

  return stars;
}
