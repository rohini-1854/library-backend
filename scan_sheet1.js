const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets['Sheet1'];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log('--- Scanning Sheet 1 ---');
    console.log(`Total rows in Sheet 1: ${data.length}`);

    // Check every 50th row to see the distribution
    for (let i = 0; i < data.length; i += 25) {
        const row = data[i];
        console.log(`Row ${i + 2}: ${row.Title} | ${row.Author_Name}`);
    }

} catch (err) {
    console.error('Error:', err.message);
}
