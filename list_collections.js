const mongoose = require('mongoose');

async function listCollections() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/librarydb');
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        console.log('Collections:');
        for (const col of collections) {
            const count = await db.collection(col.name).countDocuments();
            console.log(`- ${col.name} (${count} documents)`);
        }

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (err) {
        console.error('List failed:', err);
    }
}

listCollections();
