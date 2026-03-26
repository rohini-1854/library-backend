
import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/user.service';
import { TransactionsService } from '../transactions/transactions.service';
import { SettingsService } from '../settings/settings.service';
import * as bcrypt from 'bcryptjs';
import { LIBRARY_LOCATION } from '../config/library';

@Injectable()
export class AuthService implements OnModuleInit {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private transactionsService: TransactionsService,
        private settingsService: SettingsService,
    ) { }

    async onModuleInit() {
        // Seed admin if not exists
        const adminEmail = 'admin@library.com';
        const adminExists = await this.usersService.findByEmail(adminEmail);
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await this.usersService.create({
                email: adminEmail,
                password: hashedPassword,
                name: 'System Admin',
                role: 'admin',
            });
            console.log('Admin user seeded');
        }
    }

    async register(userData: any) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        return this.usersService.create({
            ...userData,
            password: hashedPassword,
            role: 'user', // users registering themselves are always 'user'
        });
    }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findByEmail(email);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user.toObject();
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user._id, role: user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        };
    }

    async findAllUsers() {
        return this.usersService.findAll();
    }

    async getProfile(id: string) {
        const user = await this.usersService.findById(id);
        if (!user) return null;

        // Fetch user stats for the dashboard
        const transactions = await this.transactionsService.findByUser(id);

        const borrowed = transactions.filter(t => t.status === 'issued');
        const reserved = transactions.filter(t => t.status === 'reserved');

        // Calculate accrued fines for active loans
        const unpaidFines = transactions.filter(t => !t.finePaid);
        const config = await this.settingsService.getSettings('library_config') || {};
        const fineRate = config.fineRatePerDay || 5;
        const now = new Date();

        let fineAmount = unpaidFines.reduce((sum, t) => sum + (t.fineAmount || 0), 0);

        // Add dynamic fine for overdue books not yet returned
        borrowed.forEach(t => {
            if (t.dueDate && new Date(t.dueDate) < now) {
                const diffTime = Math.max(0, now.getTime() - new Date(t.dueDate).getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                fineAmount += (diffDays * fineRate);
            }
        });

        const userData = user.toObject();
        return {
            ...userData,
            borrowed,
            reserved,
            fineAmount
        };
    }

    async updateMembership(userId: string, membershipData: any) {
        const user = await this.usersService.findById(userId);
        if (!user) throw new UnauthorizedException('User not found');

        const updates: any = { ...membershipData };

        // If admin is requesting re-upload
        if (membershipData.reuploadRequested) {
            updates.isVerified = false;
            updates.isMember = false;
            updates.registrationStep = 3; // Force back to Step 3
        }

        // If admin is verifying
        if (membershipData.isVerified === true) {
            updates.isMember = true;
            updates.reuploadRequested = false;
            updates.reuploadReason = null;

            if (!user.membershipId && !membershipData.membershipId) {
                updates.membershipId = `LBR-${Math.floor(100000 + Math.random() * 900000)}`;
                updates.membershipExpiry = new Date(new Date().setFullYear(new Date().getFullYear() + 1));
            }
        }

        return this.usersService.update(userId, updates);
    }

    // --- REGISTRATION FLOW METHODS ---

    private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    async verifyLocation(userId: string, lat: number, lng: number, gpsAddress?: string) {
        const palayamkottai = LIBRARY_LOCATION;
        const distance = this.calculateDistance(lat, lng, palayamkottai.lat, palayamkottai.lng);

        if (distance > 15) {
            return {
                success: false,
                message: `Location is too far (${distance.toFixed(1)}km). Only members within 15km of Palayamkottai are allowed.`,
                distance
            };
        }

        await this.usersService.update(userId, {
            location: { lat, lng },
            gpsAddress: gpsAddress || '',
            distanceKm: distance,
            registrationStep: 2
        });
        return { success: true, distance };
    }

    async submitPersonalDetails(userId: string, details: any) {
        await this.usersService.update(userId, {
            ...details,
            registrationStep: 3
        });
        return { success: true };
    }

    async submitDocuments(userId: string, docs: any) {
        // docs should contain idProofUrl, idProofBackUrl, photoUrl, and aadhaarAddress
        await this.usersService.update(userId, {
            ...docs,
            registrationStep: 4,
            docsSubmitted: true,
            reuploadRequested: false, // Clear flag on new submission
            reuploadReason: null
        });
        return { success: true };
    }

    async completeRegistration(userId: string, paymentData: any) {
        const user = await this.usersService.findById(userId);
        if (!user) throw new UnauthorizedException('User not found');

        // Final Verification Checking: Relaxed Address Match
        const cleanAddress = (addr: string) => addr?.toLowerCase().replace(/[^a-z0-9]/g, '') || '';
        const isAddressMatch = cleanAddress(user.address) === cleanAddress(user.aadhaarAddress);

        // Re-verify location
        const palayamkottai = LIBRARY_LOCATION;
        const distance = user.location ? this.calculateDistance(user.location.lat, user.location.lng, palayamkottai.lat, palayamkottai.lng) : 999;

        const isVerified = false; // Require manual admin approval for all new registrations

        const updateData: any = {
            paymentMode: paymentData.paymentMode,
            paymentStatus: paymentData.paymentMode === 'online' ? 'paid' : 'pending',
            isVerified: false,
            isMember: false,
            registrationStep: 5, // Registration submitted
            reuploadRequested: false,
            reuploadReason: null
        };

        const updatedUser = await this.usersService.update(userId, updateData);
        if (!updatedUser) throw new UnauthorizedException('Failed to update user');

        return {
            success: true,
            isVerified: false,
            membershipId: null,
            message: 'Registration submitted successfully. Administrative verification is pending.'
        };
    }

    async deleteUser(id: string) {
        return this.usersService.remove(id);
    }
}
