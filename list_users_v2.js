const { MongoClient } = require('mongodb');
const url = 'mongodb://127.0.0.1:27017';
const dbName = 'librarydb';

async function listUsers() {
    let client;
    try {
        client = await MongoClient.connect(url);
        const db = client.db(dbName);
        const users = await db.collection('users').find({}, { 
            projection: { name: 1, email: 1, createdAt: 1, isMember: 1 } 
        }).sort({ createdAt: 1 }).toArray();
        
        console.log('--- USER LIST ---');
        users.forEach(u => {
            console.log(`ID: ${u._id} | Name: ${u.name} | Email: ${u.email} | Created: ${u.createdAt}`);
        });
        console.log('--- END OF LIST ---');
    } catch (err) {
        console.error('Error connecting to MongoDB:', err);
    } finally {
        if (client) client.close();
    }
}

listUsers();
