const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

try {
    const workbook = XLSX.readFile(excelPath);
    console.log('--- Search Results ---');

    workbook.SheetNames.forEach(name => {
        const worksheet = workbook.Sheets[name];
        const data = XLSX.utils.sheet_to_json(worksheet);
        data.forEach((row, index) => {
            if (row.Title && row.Title.includes('jphdk')) {
                console.log(`Match in ${name}, Row ${index + 2}: Title="${row.Title}" | Author="${row.Author_Name}"`);
            }
        });
    });

} catch (err) {
    console.error('Error:', err.message);
}
