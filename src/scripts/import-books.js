const XLSX = require('xlsx');
const mongoose = require('mongoose');
const path = require('path');

async function importBooks() {
    const mongoUri = 'mongodb://localhost:27017/library';
    const filePath = path.join(__dirname, '../../..', 'library book data.xlsx');

    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const Book = mongoose.connection.db.collection('books');

        const workbook = XLSX.readFile(filePath);

        for (const sheetName of workbook.SheetNames) {
            console.log(`Processing sheet: ${sheetName}`);
            const worksheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            if (data.length === 0) continue;

            // Header is data[0]
            const rows = data.slice(1);

            let importedCount = 0;
            let skippedCount = 0;

            for (const row of rows) {
                // Column D (index 3) is Title
                if (!row[3]) {
                    skippedCount++;
                    continue;
                }

                const bookData = {
                    bookId: String(row[0] || '').trim(),
                    title: String(row[3] || '').trim(),
                    author: String(row[4] || '').trim(),
                    category: String(row[7] || 'General').trim(),
                    isbn: String(row[14] || '').trim(),
                    totalCopies: 1,
                    availableCopies: 1,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    __v: 0
                };

                try {
                    // Check if book already exists
                    const existing = await Book.findOne({ bookId: bookData.bookId });
                    if (existing) {
                        skippedCount++;
                        continue;
                    }

                    await Book.insertOne(bookData);
                    importedCount++;
                } catch (err) {
                    console.error(`Error importing ${bookData.title}:`, err.message);
                    skippedCount++;
                }
            }

            console.log(`Sheet ${sheetName} Done: Imported ${importedCount}, Skipped ${skippedCount}`);
        }

        console.log('Import completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Import failed:', err);
        process.exit(1);
    }
}

importBooks();
