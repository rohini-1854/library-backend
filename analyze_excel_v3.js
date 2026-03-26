const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);

    workbook.SheetNames.forEach((name, index) => {
        const worksheet = workbook.Sheets[name];
        const data = XLSX.utils.sheet_to_json(worksheet);
        console.log(`\n--- Sheet ${index + 1}: ${name} ---`);
        console.log(`Total Rows: ${data.length}`);
        if (data.length > 0) {
            console.log('Columns:', Object.keys(data[0]));
            console.log('Sample Data (Rows 1-5):');
            data.slice(0, 5).forEach(row => {
                console.log(`- ${row.Title} | ${row.Author_Name}`);
            });
        }
    });

} catch (err) {
    console.error('Error:', err.message);
}
