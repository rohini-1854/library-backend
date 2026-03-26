const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log('--- Spreadsheet Analysis ---');
    console.log(`Total Rows: ${data.length}`);
    if (data.length > 0) {
        console.log('Columns Found:', Object.keys(data[0]));

        console.log('\nSample Data (First 3 rows):');
        console.log(JSON.stringify(data.slice(0, 3), null, 2));

        // Detect potential legacy encoding
        const sampleStrings = data.slice(0, 10).map(row => JSON.stringify(row)).join(' ');
        const legacyPatterns = [/ehDk;/, /ePa\[k;/, /gpug";rd;/];
        const hasLegacy = legacyPatterns.some(pattern => pattern.test(sampleStrings));

        console.log('\nEncoding Detection:');
        console.log(`Legacy Bamini detected? ${hasLegacy ? 'YES' : 'NO'}`);
    }
} catch (err) {
    console.error('Error reading Excel file:', err.message);
}
