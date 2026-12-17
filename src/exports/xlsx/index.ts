import ExcelJS from 'exceljs';

export async function exportXLSX(filename: string, sheets: { name: string; data: Record<string, unknown>[] }[]) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ReminderBot';
  wb.created = new Date();

  for (const sheet of sheets) {
    const ws = wb.addWorksheet(sheet.name);
    if (sheet.data.length === 0) {
      ws.addRow(['(bo‘sh)']);
      continue;
    }
    const headers = Object.keys(sheet.data[0]);
    ws.columns = headers.map((h) => ({ header: h, key: h, width: 22 }));
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFC8F560' },
    };
    for (const row of sheet.data) {
      // Formula injection himoyasi
      const safe: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && /^[=+\-@]/.test(v)) safe[k] = `'${v}`;
        else safe[k] = v;
      }
      ws.addRow(safe);
    }
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
