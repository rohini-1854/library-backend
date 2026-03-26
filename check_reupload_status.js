const { MongoClient } = require('mongodb');
const url = 'mongodb://127.0.0.1:27017';
const dbName = 'librarydb';

async function checkReuploadStatus() {
    let client;
    try {
        client = await MongoClient.connect(url);
        const db = client.db(dbName);
        const users = await db.collection('users').find({
            $or: [
                { reuploadRequested: true },
                { docsSubmitted: true }
            ]
        }, { 
            projection: { name: 1, email: 1, reuploadRequested: 1, reuploadReason: 1, docsSubmitted: 1 } 
        }).toArray();
        
        console.log('\n--- DOCUMENT & RE-UPLOAD STATUS ---');
        if (users.length === 0) {
            console.log('No active requests or submissions found.');
        } else {
            users.forEach(u => {
                const status = u.reuploadRequested ? '⚠️ RE-UPLOAD REQUESTED' : (u.docsSubmitted ? '✅ DOCS SUBMITTED' : '⌛ PENDING');
                console.log(`Name: ${u.name}`);
                console.log(`Status: ${status}`);
                if (u.reuploadRequested) console.log(`Reason: ${u.reuploadReason}`);
                console.log('---------------------------');
            });
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        if (client) client.close();
    }
}

checkReuploadStatus();
