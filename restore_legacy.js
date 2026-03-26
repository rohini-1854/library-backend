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

        // 1. Backup
        await books.aggregate([{ $out: 'books_backup_unicode_mangled' }]).toArray();
        console.log('Backup created in books_backup_unicode_mangled');

        // 2. Read Excel
        const workbook = XLSX.readFile(excelPath);
        const sheet1 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet1']);
        const sheet2 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet2']);
        const excelAll = [...sheet1, ...sheet2];

        console.log(`Excel records found: ${excelAll.length}`);

        // 3. Create a map for quick lookup
        const excelMap = new Map();
        excelAll.forEach(row => {
            if (row.BAccess_No) {
                excelMap.set(row.BAccess_No.toString().trim(), row);
            }
        });

        // 4. Update Database
        const dbBooks = await books.find().toArray();
        let updatedCount = 0;
        let skippedCount = 0;

        for (const book of dbBooks) {
            const accessNo = book.isbn ? book.isbn.toString().trim() : null;
            const originalRow = excelMap.get(accessNo);

            if (originalRow) {
                await books.updateOne(
                    { _id: book._id },
                    {
                        $set: {
                            title: originalRow.Title || book.title,
                            author: originalRow.Author_Name || book.author,
                            publisher: originalRow.Publisher || book.publisher,
                            subject: originalRow.Subject || book.subject,
                            // If you have a specific mapping for category, add it here.
                            // Assuming Category was derived from Subject or another column.
                        }
                    }
                );
                updatedCount++;
            } else {
                skippedCount++;
            }
        }

        console.log(`\nRestoration completed.`);
        console.log(`Updated: ${updatedCount}`);
        console.log(`Skipped (No match): ${skippedCount}`);

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
