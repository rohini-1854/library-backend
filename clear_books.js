const { MongoClient } = require('mongodb');

async function run() {
    const uri = "mongodb://127.0.0.1:27017";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('librarydb');
        const books = db.collection('books');

        console.log('Clearing existing books...');
        const result = await books.deleteMany({});
        console.log(`Deleted ${result.deletedCount} books.`);

    } catch (err) {
        console.error('Failed to clear books:', err);
    } finally {
        await client.close();
    }
}

run().catch(console.dir);
