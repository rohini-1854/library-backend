const mongoose = require('mongoose');

async function seedData() {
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

        const sampleBooks = [
            { bookId: 'TNV001', title: 'Ponniyin Selvan - Part 1', author: 'Kalki', isbn: '978-81-264-154-1', category: 'Tamil Literature', totalCopies: 5, availableCopies: 5 },
            { bookId: 'TNV002', title: 'Sivagamiyin Sabatham', author: 'Kalki', isbn: '978-81-264-154-2', category: 'Tamil Literature', totalCopies: 3, availableCopies: 3 },
            { bookId: 'TNV003', title: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', isbn: '978-81-737-114-6', category: 'Biography', totalCopies: 10, availableCopies: 10 },
            { bookId: 'TNV004', title: 'The Guide', author: 'R.K. Narayan', isbn: '978-01-401-854-2', category: 'Fiction', totalCopies: 4, availableCopies: 4 },
            { bookId: 'TNV005', title: 'Digital Fortress', author: 'Dan Brown', isbn: '978-03-129-449-2', category: 'Thriller', totalCopies: 6, availableCopies: 6 },
            { bookId: 'TNV006', title: 'திருக்குறள் (Thirukkural)', author: 'Thiruvalluvar', isbn: '978-81-264-000-1', category: 'Tamil Literature', totalCopies: 20, availableCopies: 20 }
        ];

        for (const book of sampleBooks) {
            await Book.findOneAndUpdate({ bookId: book.bookId }, book, { upsert: true, new: true });
        }

        console.log('Sample books seeded successfully');

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (err) {
        console.error('Error seeding data:', err);
    }
}

seedData();
