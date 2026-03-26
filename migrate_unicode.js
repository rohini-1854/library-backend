const { MongoClient } = require('mongodb');

const charMap = {
    'm': 'அ', 'M': 'ஆ', 'p': 'இ', 'P': 'ஈ', 'c': 'உ', 'C': 'ஊ', 'v': 'எ', 'V': 'ஏ', 'I': 'ஐ', 'x': 'ஒ', 'X': 'ஓ', 'xs': 'ஔ',
    'f': 'க', 'r': 'ச', 's': 'ள', 'l': 'ட', 'z': 'ண', 'j': 'த', 'e': 'ந', 'g': 'ப', 'k': 'ம', 'a': 'ய', 'u': 'ர', 'y': 'ல', 't': 'வ', 'o': 'ழ', 'w': 'ற', 'd': 'ன',
    'A': 'ஜ', 'B': 'ஷ', 'S': 'ஸ', '`': 'ஹ', 'N': 'க்ஷ', '!' : 'ச்',
    'J': 'து', 'U': 'ரு', 'G': 'ளு', 'W': 'று', 'D': 'னு', 'L': 'டு', 'F': 'மு', 'K': 'மு',
    'H': 'ழ', 'Z': 'ணீ', 'Y': 'ளீ', 
    'h': 'ா', 'p': 'ி', 'P': 'ீ', 'q': 'ு', 'R': 'ூ', 'b': 'ெ', 'B': 'ே', 'i': 'ை', 'Q': 'ொ', 'W': 'ோ', 'T': 'ௌ',
    ';': '்', '[': 'ு', ']': 'ூ', '~': '்',
    'n': 'ே',
    '"': 'ஞ',
    '#': 'ஷ',
    '$': 'ஜ',
    ',': 'இ',
    '=': 'ஸ்ரீ',
    '\\': 'மூ',
    ':': '்',
    '\'': 'ங்',
    '@': 'ங்',
    'E': 'நு',
    '{': 'யூ',
    '|': 'சீ',
    'X': 'ஓ',
};

const prefixes = ['b', 'B', 'i', 'n'];

// Categories found in Sheet 1 that should be preserved as English if they match exactly
const englishCategories = new Set([
    'BIOGRAPHY', 'STORIES', 'PHILOSOPHY', 'EDUCATION', 'ESSAYS', 'ZOOLOGY', 'POEM', 
    'SOCIOLOGY', 'HISTORY', 'RELIGION', 'GENERAL', 'LITERATURE', 'ECONOMICS', 
    'LINGUISTICS', 'SPORTS', 'MEDICINE', 'LETTERS', 'MECHANICAL', 'SCIENCE', 
    'CHEMISTRY', 'MYSTICISM', 'DICTIONARY', 'BIOLOGY', 'BOTANY', 'USEFUL ARTS', 
    'PSYCHOLOGY', 'ENGINEERING', 'FINE ARTS', 'COMPUTER SCIENCE', 'LAW', 
    'MATHEMATICS', 'JOURNALISM', 'POLITICAL SCIENCE', 'GEOGRAPHY', 'PHYSICS', 
    'SPEECHES', 'DRAMA'
]);

function isLikelyEnglish(text) {
    if (!text || typeof text !== 'string') return true;
    const trimmed = text.trim();
    if (trimmed === '') return true;
    
    // Check if it's a known English category
    if (englishCategories.has(trimmed)) return true;

    // Pattern 1: All CAPS English or punctuation
    // Increased robustness for mixed punctuation and start/end whitespace
    if (/^[A-Z0-9\s\.\,\-\/\&\(\)\!\%\*\+\?\:\=\[\]\@\#\$\|\\\'\x22\x27]+$/.test(trimmed)) return true;
    
    // Pattern 2: Title Case English (at least 2 words)
    // If it's more than 2 words in Title Case and HAS NO Bamini hallmarks (; [ ] ~)
    if (/^[A-Z][a-z]+(\s[A-Z][a-z]+)+$/.test(trimmed) && !/[;\[\]\~\^\*]/.test(trimmed)) {
        return true;
    }

    return false;
}

function baminiToUnicode(text) {
    if (!text || typeof text !== 'string') return text;
    if (isLikelyEnglish(text)) return text;

    let s = text;
    
    const commonWords = {
        'thH;f;if': 'வாழ்க்கை',
        'tuyhW': 'வரலாறு',
        'fzpjk;': 'கணிதம்',
        'kd,ay;': 'மனவியல்',
        'jj;Jtk;': 'தத்துவம்',
        'eifr;Rit': 'நகைச்சுவை',
        'kUj;Jtk;': 'மருத்துவம்',
        ',yf;fpak;': 'இலக்கியம்',
        'fzpdp mwptpay;': 'கணினி அறிவியல்',
        'ehlfk;': 'நாடகம்',
        'fl;Liu': 'கட்டுரை',
        'vpy@fpay;': 'விலங்கியல்',
        'mwptpay;': 'அறிவியல்',
        'rkak;': 'சமயம்',
        'tpisahl;L': 'விளையாட்டு',
        'bghwpapay;': 'பொறியியல்',
        ',aw;gpay;': 'இயற்பியல்',
        'bghUshjhuk;': 'பொருளாதாரம்',
        'bkhHpapay;': 'மொழியியல்',
        ' Ez:fiy': 'நுண்கலை',
        'r\ftpay;': 'சமூகவியல்',
        'bghJik': 'பொதுமை',
        'ehty;': 'நாவல்',
        'g[[tpapay;': 'புவியியல்',
        'gad;gLk; fiyfs;': 'பயன்படும் கலைகள்',
        'fz;zpuhy;': 'கண்ணீரால்',
        'sq;': 'அடு'
    };

    for (const [key, value] of Object.entries(commonWords)) {
        const regex = new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
        s = s.replace(regex, value);
    }

    let result = '';
    for (let i = 0; i < s.length; i++) {
        const char = s[i];
        
        if (prefixes.includes(char) && i + 1 < s.length) {
            const nextChar = s[i + 1];
            if ((char === 'b') && i + 2 < s.length && s[i + 2] === 'h') {
                result += (charMap[nextChar] || nextChar) + 'ொ';
                i += 2;
            } else if ((char === 'B' || char === 'n') && i + 2 < s.length && s[i + 2] === 'h') {
                result += (charMap[nextChar] || nextChar) + 'ோ';
                i += 2;
            } else if (char === 'b') {
                result += (charMap[nextChar] || nextChar) + 'ெ';
                i++;
            } else if (char === 'B' || char === 'n') {
                result += (charMap[nextChar] || nextChar) + 'ே';
                i++;
            } else if (char === 'i') {
                result += (charMap[nextChar] || nextChar) + 'ை';
                i++;
            } else {
                result += charMap[char] || char;
            }
        } else {
            result += charMap[char] || char;
        }
    }

    return result;
}

async function migrate() {
    const uri = "mongodb://127.0.0.1:27017";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('librarydb');
        const books = db.collection('books');

        const allBooks = await books.find({ language: 'Tamil' }).toArray();
        console.log(`Analyzing ${allBooks.length} Tamil books for DEFINITIVE ABSOLUTE refined migration...`);
        
        let updatedCount = 0;
        let skippedCount = 0;

        for (const book of allBooks) {
            const updates = {};
            const fields = ['title', 'author', 'publisher', 'subject', 'category'];
            
            let changed = false;
            for (const field of fields) {
                if (book[field]) {
                    const converted = baminiToUnicode(book[field]);
                    if (converted !== book[field]) {
                        updates[field] = converted;
                        changed = true;
                    }
                }
            }

            if (changed) {
                await books.updateOne({ _id: book._id }, { $set: updates });
                updatedCount++;
            } else {
                skippedCount++;
            }
        }

        console.log(`\n✅ Migration Success! Processed: ${updatedCount}, Skipped English: ${skippedCount}`);
    } catch (err) {
        console.error("Migration Failed:", err);
    } finally {
        await client.close();
    }
}

migrate();
