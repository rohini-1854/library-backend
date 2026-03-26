const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/librarydb');
        console.log('Connected to MongoDB');

        const userSchema = new mongoose.Schema({
            email: { type: String, required: true, unique: true },
            password: { type: String, required: true },
            name: { type: String, required: true },
            role: { type: String, enum: ['user', 'admin'], default: 'user' }
        }, { collection: 'users', timestamps: true });

        const User = mongoose.model('User', userSchema);

        const adminEmail = 'admin@library.com';
        const existingAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('Admin already exists. Updating password...');
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await User.updateOne({ _id: existingAdmin._id }, { password: hashedPassword, role: 'admin' });
            console.log('Admin password updated to "admin123"');
        } else {
            console.log('Admin not found. Creating...');
            const hashedPassword = await bcrypt.hash('admin123', 10);
            const newAdmin = new User({
                email: adminEmail,
                password: hashedPassword,
                name: 'System Admin',
                role: 'admin'
            });
            await newAdmin.save();
            console.log('Admin user created successfully');
        }

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (err) {
        console.error('Error seeding admin:', err);
    }
}

seedAdmin();
