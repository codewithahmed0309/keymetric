export interface Art { name: string; wpm: number | string; accuracy: number | string; date: string; id: string; qr?: string; site?: string; mark?: string }
const esc = (v: unknown) => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

/** A4 landscape certificate, shared by the on-screen preview and the PDF. */
export function certSvg(a: Art) {
  const navy = '#10244a', gold = '#b08d3c'
  const t = (x: number, y: number, size: number, text: unknown, extra = '', fill = navy) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${esc(text)}</text>`
  const corner = (x: number, y: number, sx: number, sy: number) =>
    `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 0H170L130 22H22V130L0 170Z" fill="${navy}"/><path d="M34 34H118M34 34V118" stroke="${gold}" stroke-width="5"/></g>`
  const stat = (x: number, label: string, value: string) => t(x, 565, 17, label, '', '#5b6478') + t(x, 600, 28, value, 'font-weight="bold"')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1188" height="840" viewBox="0 0 1188 840" font-family="Georgia, 'Times New Roman', serif">
<rect width="1188" height="840" fill="#fffdf7"/>
<rect x="24" y="24" width="1140" height="792" fill="none" stroke="${navy}" stroke-width="6"/>
<rect x="40" y="40" width="1108" height="760" fill="none" stroke="${gold}" stroke-width="2"/>
${corner(24, 24, 1, 1)}${corner(1164, 24, -1, 1)}${corner(24, 816, 1, -1)}${corner(1164, 816, -1, -1)}
${t(594, 118, 34, 'KeyMetric', 'font-weight="bold"')}
${t(594, 144, 15, 'Learn. Practice. Type. Achieve.', 'font-style="italic"', gold)}
${t(594, 228, 58, 'CERTIFICATE', 'font-weight="bold" letter-spacing="10"')}
${t(594, 270, 24, 'OF ACHIEVEMENT', 'letter-spacing="8"', gold)}
${t(594, 330, 21, 'This certificate is proudly presented to')}
${t(594, 412, a.name.length > 28 ? 42 : 60, a.name, 'font-style="italic"')}
<path d="M314 438H874" stroke="${gold}" stroke-width="2"/>
${t(594, 482, 21, 'for successfully completing the KeyMetric Typing Examination.')}
${stat(354, 'Typing speed', `${a.wpm} WPM`)}${stat(594, 'Accuracy', `${a.accuracy}%`)}${stat(834, 'Examination date', a.date)}
${a.qr ? `<image href="${a.qr}" x="150" y="625" width="105" height="105"/>` : `<rect x="150" y="625" width="105" height="105" fill="none" stroke="${gold}"/>${t(202, 683, 16, 'QR code')}`}
${t(230, 755, 14, `Certificate ID: ${a.id}`)}
${a.site ? t(230, 776, 13, `Verify at ${a.site}`, '', '#5b6478') : ''}
<circle cx="594" cy="700" r="66" fill="${gold}"/><circle cx="594" cy="700" r="58" fill="none" stroke="#fffdf7" stroke-width="3" stroke-dasharray="5 5"/>
${t(594, 697, 20, 'VERIFIED', 'font-weight="bold"', '#fff')}${t(594, 723, 14, 'TYPIST', 'letter-spacing="4"', '#fff')}
<path d="M838 710H1058" stroke="${navy}" stroke-width="1.5"/>
${t(948, 736, 18, 'Authorised issuer')}${t(948, 758, 14, 'Issued by KeyMetric', '', '#5b6478')}
${a.mark ? t(594, 790, 16, a.mark, 'font-weight="bold"', '#b91c1c') : ''}
</svg>`
}
export const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)