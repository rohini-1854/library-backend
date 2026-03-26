const XLSX = require('xlsx');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);
    console.log('Sheet Names:', workbook.SheetNames);

    workbook.SheetNames.forEach(name => {
        const sheet = workbook.Sheets[name];
        const rows = XLSX.utils.sheet_to_json(sheet);
        console.log(`Sheet: ${name}, Row Count: ${rows.length}`);
    });
} catch (err) {
    console.error('Error reading Excel:', err);
}
