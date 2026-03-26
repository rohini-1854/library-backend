const XLSX = require('xlsx');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);
    console.log('Sheet Names:', workbook.SheetNames);

    workbook.SheetNames.forEach(name => {
        const sheet = workbook.Sheets[name];
        const data = XLSX.utils.sheet_to_json(sheet).slice(0, 5);
        console.log(`\n--- ${name} (Top 5 rows) ---`);
        console.log(JSON.stringify(data, null, 2));
    });
} catch (err) {
    console.error('Error reading Excel:', err);
}
