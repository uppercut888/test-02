import Papa from 'papaparse';
import { BAStats, CSVRow } from '../types';

export const parseCSV = (file: File): Promise<CSVRow[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data as CSVRow[]);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

export const aggregateData = (rows: CSVRow[]): BAStats[] => {
  const baMap = new Map<string, { amounts: number[] }>();

  // Heuristic to find columns
  // Looking for keys containing "BA", "Partner", "Account" for ID
  // Looking for keys containing "Amount", "DMBTR", "WRBTR", "Net" for Value
  if (rows.length === 0) return [];

  const keys = Object.keys(rows[0]);
  const idKey = keys.find(k => /BA|Partner|Account|Customer|ID/i.test(k)) || keys[0];
  const amountKey = keys.find(k => /Amount|Net|Val|DMBTR|WRBTR/i.test(k));

  if (!amountKey) {
    throw new Error("ไม่พบคอลัมน์ยอดเงิน (Amount) ใน CSV");
  }

  rows.forEach(row => {
    const id = String(row[idKey] || "Unknown").trim();
    // Remove commas and convert to float
    let amountStr = String(row[amountKey]);
    amountStr = amountStr.replace(/,/g, ''); 
    const amount = parseFloat(amountStr);

    if (id && !isNaN(amount)) {
      if (!baMap.has(id)) {
        baMap.set(id, { amounts: [] });
      }
      baMap.get(id)?.amounts.push(amount);
    }
  });

  const stats: BAStats[] = [];

  baMap.forEach((val, key) => {
    const total = val.amounts.reduce((a, b) => a + b, 0);
    const count = val.amounts.length;
    const avg = total / count;
    
    // Calculate StdDev
    const squareDiffs = val.amounts.map(v => Math.pow(v - avg, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / count;
    const stdDev = Math.sqrt(avgSquareDiff);

    stats.push({
      id: key,
      totalAmount: total,
      avgAmount: avg,
      transactionCount: count,
      stdDev: stdDev
    });
  });

  return stats;
};
