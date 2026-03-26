const mongoose = require('mongoose');
async function checkAdmin() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/librarydb');
        const userSchema = new mongoose.Schema({
            email: String,
            role: String
        }, { collection: 'users' });
        const User = mongoose.model('User', userSchema);
        const admin = await User.findOne({ email: 'admin@library.com' });
        if (admin) {
            console.log('ADMIN FOUND:', admin);
        } else {
            console.log('ADMIN NOT FOUND');
        }
        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}
checkAdmin();
