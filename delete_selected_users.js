const { MongoClient, ObjectId } = require('mongodb');
const url = 'mongodb://127.0.0.1:27017';
const dbName = 'librarydb';

async function deleteUsers() {
    let client;
    try {
        client = await MongoClient.connect(url);
        const db = client.db(dbName);
        
        const idsToDelete = [
            '69b50de8daddb9eecfd92ead', // sindhu
            '69b512f2d6f359fd6e0cd797'  // rr
        ];

        const result = await db.collection('users').deleteMany({
            _id: { $in: idsToDelete.map(id => new ObjectId(id)) }
        });
        
        console.log(`Successfully deleted ${result.deletedCount} users.`);
    } catch (err) {
        console.error('Error deleting users:', err);
    } finally {
        if (client) client.close();
    }
}

deleteUsers();
