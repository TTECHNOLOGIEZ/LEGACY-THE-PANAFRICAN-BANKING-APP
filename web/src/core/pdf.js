// A one-page text PDF, small enough to avoid a dependency. Covers Latin text and the euro sign.
const CP = { '€': 0x80, '’': 0x92, '–': 0x96, '…': 0x85, '\u202f': 0x20, '\u00a0': 0x20 };
function encode(text) {
  return [...String(text)].map((c) => {
    const code = CP[c] ?? c.codePointAt(0);
    if (code > 255) { const plain = c.normalize('NFD')[0]; return plain.codePointAt(0) < 127 ? plain : '?'; }
    return code < 32 || code > 126 || '()\\'.includes(c) ? `\\${code.toString(8).padStart(3, '0')}` : String.fromCharCode(code);
  }).join('');
}

export function receiptPdf({ title, notice, rows }) {
  const at = (x, y, size, font, text) => `BT /${font} ${size} Tf ${x} ${y} Td (${encode(text)}) Tj ET`;
  const wrap = (s, n) => String(s).split(' ').reduce((lines, w) => { const l = lines.at(-1); if (l && (l + w).length < n) lines[lines.length - 1] = `${l} ${w}`; else lines.push(w); return lines; }, []);
  const body = [at(56, 770, 20, 'B', title)];
  let y = 742;
  for (const line of wrap(notice, 82)) { body.push(at(56, y, 11, 'R', line)); y -= 16; }
  y -= 14;
  for (const [label, value] of rows) {
    body.push(at(56, y, 11, 'R', label));
    for (const line of wrap(value, 48)) { body.push(at(250, y, 11, 'B', line)); y -= 16; }
    y -= 8;
  }
  const stream = body.join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /R 5 0 R /B 6 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    ...['Helvetica', 'Helvetica-Bold'].map((f) => `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`),
  ];
  let out = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => { const start = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return start; });
  const xref = out.length;
  return `${out}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
}
