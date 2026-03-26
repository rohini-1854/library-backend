const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);
    const sheet2Name = workbook.SheetNames[1];
    if (sheet2Name) {
        const worksheet = workbook.Sheets[sheet2Name];
        const data = XLSX.utils.sheet_to_json(worksheet);
        console.log(`\n--- Sheet 2: ${sheet2Name} ---`);
        console.log(`Total Rows: ${data.length}`);
        data.slice(0, 10).forEach(row => {
            console.log(`- ${row.Title} | ${row.Author_Name}`);
        });
    } else {
        console.log('Sheet 2 not found');
    }

} catch (err) {
    console.error('Error:', err.message);
}
