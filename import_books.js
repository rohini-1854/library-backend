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

        console.log('Reading Excel file...');
        const workbook = XLSX.readFile(excelPath);

        const sheet1 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet1'] || workbook.Sheets[workbook.SheetNames[0]]);
        const sheet2 = XLSX.utils.sheet_to_json(workbook.Sheets['Sheet2'] || workbook.Sheets[workbook.SheetNames[1]]);

        let upsertedCount = 0;

        // Process Sheet1 (Tamil)
        for (const row of sheet1) {
            const bAccessNo = row.BAccess_No ? row.BAccess_No.toString().trim() : null;
            if (!bAccessNo || !row.Title) continue;

            const bookData = {
                bookId: bAccessNo,
                title: row.Title,
                author: row.Author_Name || 'Unknown Author',
                isbn: bAccessNo,
                publisher: row.Publisher || null,
                subject: row.Subject || null,
                category: row.Subject || 'General',
                totalCopies: row.totalCopies || 1,
                availableCopies: row.availableCopies || 1,
                language: 'Tamil'
            };

            await books.updateOne({ bookId: bAccessNo }, { $set: bookData }, { upsert: true });
            upsertedCount++;
        }

        // Process Sheet2 (English)
        for (const row of sheet2) {
            const bAccessNo = row.BAccess_No ? row.BAccess_No.toString().trim() : null;
            if (!bAccessNo || !row.Title) continue;

            const bookData = {
                bookId: bAccessNo,
                title: row.Title,
                author: row.Author_Name || 'Unknown Author',
                isbn: bAccessNo,
                publisher: row.Publisher || null,
                subject: row.Subject || null,
                category: row.Subject || 'General',
                totalCopies: row.totalCopies || 1,
                availableCopies: row.availableCopies || 1,
                language: 'English'
            };

            await books.updateOne({ bookId: bAccessNo }, { $set: bookData }, { upsert: true });
            upsertedCount++;
        }

        console.log(`\nImport Process Finished.`);
        console.log(`Total Records Synced: ${upsertedCount}`);

    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.close();
    }
}

run().catch(console.dir);
