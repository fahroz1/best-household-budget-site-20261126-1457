// HomeLedger charts — hand-drawn canvas charts, no library.
// Donut: spending share by category. Bars: income vs spending per month.

function setupCanvas(canvas, width, height) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  return ctx;
}

export function drawDonut(canvas, slices) {
  const size = 220;
  const ctx = setupCanvas(canvas, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const outer = 96;
  const inner = 58;
  const total = slices.reduce((a, s) => a + s.value, 0);
  if (!total) {
    ctx.fillStyle = '#e8ede7';
    ctx.beginPath(); ctx.arc(cx, cy, outer, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d6b60'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = '#1d2a20';
  ctx.font = '700 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#5d6b60';
  ctx.font = '12px sans-serif';
  ctx.fillText('spent this month', cx, cy + 16);
}

export function drawBars(canvas, months) {
  // months: [{ label, income, spent }]
  const width = 520;
  const height = 260;
  const ctx = setupCanvas(canvas, width, height);
  const padL = 52;
  const padB = 30;
  const padT = 14;
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const maxVal = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1000);
  const top = Math.ceil(maxVal / 2000) * 2000;

  ctx.strokeStyle = '#dfe5dc';
  ctx.fillStyle = '#5d6b60';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (top / 4) * i;
    const y = padT + plotH - (v / top) * plotH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(width - 12, y); ctx.stroke();
    ctx.fillText('$' + (v / 1000) + 'k', padL - 8, y + 4);
  }

  const slot = plotW / months.length;
  const barW = 20;
  months.forEach((m, i) => {
    const x0 = padL + i * slot + slot / 2;
    const inH = (m.income / top) * plotH;
    const outH = (m.spent / top) * plotH;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x0 - barW - 3, padT + plotH - inH, barW, inH);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x0 + 3, padT + plotH - outH, barW, outH);
    ctx.fillStyle = '#1d2a20';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.label, x0, height - 10);
  });

  // legend
  ctx.textAlign = 'left';
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#15803d';
  ctx.fillRect(padL, 0, 10, 10);
  ctx.fillStyle = '#1d2a20';
  ctx.fillText('Income', padL + 15, 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(padL + 72, 0, 10, 10);
  ctx.fillStyle = '#1d2a20';
  ctx.fillText('Spending', padL + 87, 10);
}
