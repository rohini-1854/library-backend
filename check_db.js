const mongoose = require('mongoose');

async function checkTransactions() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/librarydb');
        console.log('Connected to MongoDB (librarydb)');

        const UserSchema = new mongoose.Schema({
            email: String,
            name: String
        });
        const User = mongoose.model('User', UserSchema);

        const TransactionSchema = new mongoose.Schema({
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            status: String,
            dueDate: Date
        });
        const Transaction = mongoose.model('Transaction', TransactionSchema);

        const users = await User.find({});
        console.log(`Total users in DB: ${users.length}`);
        users.forEach(u => console.log(`User: ${u.name} (${u.email}) ID: ${u._id}`));

        const transactions = await Transaction.find({}).populate('user');
        console.log(`Total transactions in DB: ${transactions.length}`);

        transactions.forEach(t => {
            console.log(`Transaction: ${t._id} | Status: ${t.status} | UserID: ${t.user?._id || t.user} | UserName: ${t.user?.name || 'N/A'}`);
        });

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

checkTransactions();
