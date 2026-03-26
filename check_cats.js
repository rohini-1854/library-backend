const mongoose = require('mongoose');

async function check() {
    await mongoose.connect('mongodb://localhost:27017/library');
    const books = await mongoose.connection.db.collection('books').find({}).toArray();

    const tamilBooksWithEnglishCategories = [];
    const englishCategories = new Set();

    books.forEach(b => {
        const isTamilTitle = /[;\"\'@#\\$\[\]\{\\}\|\\\^~]|;$|[a-z][A-Z]/.test(b.title);
        const isTamilCat = /[;\"\'@#\\$\[\]\{\\}\|\\\^~]|;$|[a-z][A-Z]/.test(b.category);

        if (isTamilTitle && !isTamilCat && b.category !== 'General') {
            tamilBooksWithEnglishCategories.push({
                id: b.bookId,
                title: b.title,
                category: b.category
            });
            englishCategories.add(b.category);
        }
    });

    console.log('Unique English Categories used by Tamil Books:', Array.from(englishCategories));
    console.log('Sample books:', tamilBooksWithEnglishCategories.slice(0, 10));
    process.exit(0);
}

check();
