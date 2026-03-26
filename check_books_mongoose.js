const mongoose = require('mongoose');

async function checkBooks() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/librarydb');
        console.log('Connected to MongoDB');

        const bookSchema = new mongoose.Schema({
            bookId: { type: String, required: true, unique: true },
            title: { type: String, required: true },
            author: { type: String, required: true },
            isbn: { type: String },
            category: { type: String },
            totalCopies: { type: Number, default: 1 },
            availableCopies: { type: Number, default: 1 }
        }, { collection: 'books' });

        const Book = mongoose.model('Book', bookSchema);

        const total = await Book.countDocuments();
        console.log(`Total books in DB: ${total}`);

        if (total > 0) {
            const sample = await Book.find().limit(10).lean();
            console.log('Sample books:');
            console.log(JSON.stringify(sample, null, 2));
        }

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (err) {
        console.error('Check failed:', err);
    }
}

checkBooks();
