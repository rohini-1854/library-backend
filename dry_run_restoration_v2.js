const { MongoClient } = require('mongodb');
const XLSX = require('xlsx');
const path = require('path');

const excelPath = 'd:\\LibraryWebApp\\library book data.xlsx';

async function run() {
    const uri = "mongodb://127.0.0.1:27017";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('librarydb');
        const books = db.collection('books');

        const dump = await books.find().sort({ createdAt: 1 }).toArray();
        const workbook = XLSX.readFile(excelPath);
        const sheet1 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet1']);
        const sheet2 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet2']);

        const excelAll = [...sheet1, ...sheet2];

        console.log(`Database records: ${dump.length}`);
        console.log(`Excel records: ${excelAll.length}`);

        console.log('\n--- Comparison ---');
        // Let's check records that match by Title (fuzzy)
        let matches = 0;
        for (let i = 0; i < Math.min(10, dump.length, excelAll.length); i++) {
            console.log(`[${i}] DB: "${dump[i].title}" | Excel: "${excelAll[i].Title}"`);
        }

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
