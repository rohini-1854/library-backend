const mongoose = require('mongoose');

async function debugSubhashini() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/librarydb');
        console.log('Connected');

        const Transaction = mongoose.model('Transaction', new mongoose.Schema({
            user: mongoose.Schema.Types.ObjectId,
            status: String
        }));

        const userId = '699f44b71b8ccebd1009caa0';
        const transactions = await Transaction.find({ user: new mongoose.Types.ObjectId(userId) });
        console.log(`Transactions for ${userId}: ${transactions.length}`);

        const borrowed = transactions.filter(t => t.status === 'issued');
        const reserved = transactions.filter(t => t.status === 'reserved');

        console.log('Borrowed:', borrowed.length);
        console.log('Reserved:', reserved.length);
        console.log('All Statuses:', transactions.map(t => t.status));

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

debugSubhashini();
