// PDF eksport (pdfmake) — TypeScript tuzatilgan
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

export async function exportPDF(title: string, lines: string[]) {
  // @ts-expect-error pdfmake vfs
  pdfMake.vfs = pdfFonts.pdfMake.vfs;

  const content: Record<string, unknown>[] = [
    { text: title, style: 'header' },
  ];

  for (const line of lines) {
    content.push({ text: line, margin: [0, 4, 0, 0] });
  }

  pdfMake.createPdf({
    content: content as never,
    styles: { header: { fontSize: 18, bold: true, marginBottom: 12 } as never },
  }).download(title.replace(/\s+/g, '-') + '.pdf');
}
