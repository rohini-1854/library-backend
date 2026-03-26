const mongoose = require('mongoose');

async function listDbs() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/admin');
        console.log('Connected to MongoDB admin');

        const admin = mongoose.connection.db.admin();
        const dbs = await admin.listDatabases();
        console.log('Databases:');
        console.log(JSON.stringify(dbs, null, 2));

        await mongoose.disconnect();
    } catch (err) {
        console.error('List DBs failed:', err);
    }
}

listDbs();
