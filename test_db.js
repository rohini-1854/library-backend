const { MongoClient } = require('mongodb');

async function test() {
    const uri = "mongodb://127.0.0.1:27017";
    const client = new MongoClient(uri);
    try {
        await client.connect();
        console.log("Connected successfully to MongoDB");
        const db = client.db('librarydb');
        const count = await db.collection('books').countDocuments();
        console.log(`Total books: ${count}`);
        
        const sample = await db.collection('books').findOne({ title: /[\u0B80-\u0BFF]/ });
        if (sample) {
            console.log("Found Unicode Tamil book:", sample.title);
        } else {
            console.log("No Unicode Tamil books found yet.");
        }
    } catch (e) {
        console.error("Connection failed:", e.message);
    } finally {
        await client.close();
    }
}

test();
