const fs = require('fs');
const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';
const dumpPath = 'd:\\LibraryWebApp\\library-backend\\books_dump.json';

try {
    const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
    const workbook = XLSX.readFile(excelPath);
    const sheet1 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet1']);
    const sheet2 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet2']);

    const excelAll = [...sheet1, ...sheet2];

    console.log(`Database records: ${dump.length}`);
    console.log(`Excel records: ${excelAll.length}`);

    // Check first 10
    console.log('\n--- First 10 Comparison ---');
    for (let i = 0; i < Math.min(10, dump.length, excelAll.length); i++) {
        console.log(`DB ${i}: ${dump[i].title} | Excel ${i}: ${excelAll[i].Title}`);
    }

} catch (err) {
    console.error('Error:', err.message);
}
