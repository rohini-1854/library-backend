const { MongoClient } = require('mongodb');

function baminiToUnicode(text) {
    if (!text || typeof text !== 'string') return text;

    let s = text;

    // Advanced mapping for combinations and missed characters
    const charMap = {
        'm': 'அ', 'M': 'ஆ', 'I': 'இ', ' <': 'ஈ', 'c': 'உ', 'C': 'ஊ', 'v': 'எ', 'V': 'ஏ', 'I': 'ஐ', ' x': 'ஒ', 'X': 'ஓ', 'xs': 'ஔ',
        'f': 'க', 'r': 'ங', 's': 'ச', 'Q': 'ஞ', 'l': 'ட', 'z': 'ண', 'j': 'த', 'e': 'ந', 'g': 'ப', 'k': 'ம', 'a': 'ய', 'u': 'ர', 'y': 'ல', 't': 'வ', 'o': 'ழ', 's': 'ள', 'w': 'ற', 'd': 'ன',
        'A': 'ஜ', 'B': 'ஷ', 'S': 'ஸ', '`': 'ஹ', 'n': 'க்ஷ',
        'h': 'ா', 'p': 'ி', 'P': 'ீ', 'S': 'ு', 'R': 'ூ', 'b': 'ெ', 'B': 'ே', 'i': 'ை', 'Q': 'ொ', 'W': 'ோ', 'T': 'ௌ',
        ';': '்', '"': 'ஞ', '[': 'ு', '#': 'ஷ', 'H': 'ழ்', 'y': 'ல', 'v': 'எ', 'V': 'ஏ'
    };

    const prefixes = ['b', 'B', 'i'];

    // Specific replacements for known common patterns
    s = s.replace(/thH;f;if/g, 'வாழ்க்கை');
    s = s.replace(/tuyhW/g, 'வரலாறு');
    s = s.replace(/fz;zpuhy;/g, 'கண்ணீரால்');
    s = s.replace(/fhg;nghk;/g, 'காப்போம்');
    s = s.replace(/rpWth;fS;ffhd/g, 'சிறுவர்களுக்கான');
    s = s.replace(/Md;kPf/g, 'ஆன்மீக');
    s = s.replace(/fijfs;/g, 'கதைகள்');

    let result = '';
    for (let i = 0; i < s.length; i++) {
        const char = s[i];
        if (prefixes.includes(char) && i + 1 < s.length) {
            const nextChar = s[i + 1];
            const unicodeConsonant = charMap[nextChar] || nextChar;
            const unicodeVowel = charMap[char] || char;
            result += unicodeConsonant + unicodeVowel;
            i++;
        } else if (char === 'e' && i + 1 < s.length && s[i + 1] === 'h') {
            result += 'நா';
            i++;
        } else {
            result += charMap[char] || char;
        }
    }

    return result;
}

async function run() {
    const uri = "mongodb://127.0.0.1:27017";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('librarydb');
        const books = db.collection('books');

        const allBooks = await books.find().toArray();
        let updatedCount = 0;

        for (const book of allBooks) {
            const newTitle = baminiToUnicode(book.title);
            const newAuthor = baminiToUnicode(book.author);
            const newPublisher = baminiToUnicode(book.publisher);
            const newSubject = baminiToUnicode(book.subject);
            const newCategory = baminiToUnicode(book.category);

            if (newTitle !== book.title || newAuthor !== book.author || newPublisher !== book.publisher || newSubject !== book.subject || newCategory !== book.category) {
                await books.updateOne(
                    { _id: book._id },
                    { $set: { title: newTitle, author: newAuthor, publisher: newPublisher, subject: newSubject, category: newCategory } }
                );
                updatedCount++;
            }
        }

        console.log(`\nFinal Migration completed. Total records updated/refined: ${updatedCount}`);
    } finally {
        await client.close();
    }
}

run().catch(console.dir);
