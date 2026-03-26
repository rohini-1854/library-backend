import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Transaction } from './transaction.schema';
import { BooksService } from '../books/books.service';
import { SettingsService } from '../settings/settings.service';
import { UsersService } from '../users/user.service';

@Injectable()
export class TransactionsService {
    constructor(
        @InjectModel(Transaction.name) private transactionModel: Model<Transaction>,
        private booksService: BooksService,
        private settingsService: SettingsService,
        private usersService: UsersService,
    ) { }

    async issueBook(bookId: string, userId: string): Promise<Transaction> {
        const user = await this.usersService.findById(userId);
        if (!user || !user.isVerified || !user.isMember) {
            throw new BadRequestException('Citizen eligibility check failed: Member must be verified and active to borrow assets.');
        }

        const book = await this.booksService.findOne(bookId);

        // Check if there's an existing reservation
        let transaction = await this.transactionModel.findOne({
            book: bookId as any,
            user: userId as any,
            status: 'reserved'
        });

        if (transaction) {
            // Convert reservation to issue
            transaction.status = 'issued';
            transaction.issueDate = new Date();
            const config = await this.settingsService.getSettings('library_config') || {};
            const borrowDays = config.standardBorrowDays || 14;
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + borrowDays);
            transaction.dueDate = dueDate;

            // availableCopies was already decremented during reservation
            return (await transaction.save()).populate(['book', 'user']);
        }

        // Standard issue flow
        if (book.availableCopies <= 0) {
            throw new BadRequestException('No copies available for this book');
        }

        const config = await this.settingsService.getSettings('library_config') || {};
        const borrowDays = config.standardBorrowDays || 14;

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + borrowDays);

        transaction = new this.transactionModel({
            book: bookId,
            user: userId,
            dueDate,
            status: 'issued'
        });

        await this.booksService.update(bookId, {
            availableCopies: book.availableCopies - 1,
        });

        return (await transaction.save()).populate(['book', 'user']);
    }

    async returnBook(transactionId: string): Promise<Transaction> {
        const transaction = await this.transactionModel.findById(transactionId);
        if (!transaction || transaction.status === 'returned') {
            throw new BadRequestException('Invalid transaction or book already returned');
        }

        transaction.status = 'returned';
        transaction.returnDate = new Date();

        const config = await this.settingsService.getSettings('library_config') || {};
        const fineRate = config.fineRatePerDay || 5;

        // Calculate fine: Dynamic rate per day overdue
        const diffTime = Math.max(0, transaction.returnDate.getTime() - transaction.dueDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        transaction.fineAmount = diffDays * fineRate;

        const book = await this.booksService.findOne(transaction.book.toString());
        await this.booksService.update(transaction.book.toString(), {
            availableCopies: book.availableCopies + 1,
        });

        return transaction.save();
    }

    async reportLostBook(transactionId: string): Promise<Transaction> {
        const transaction = await this.transactionModel.findById(transactionId).populate('book');
        if (!transaction || transaction.status !== 'issued') {
            throw new BadRequestException('Only active issued books can be marked as lost');
        }

        const config = await this.settingsService.getSettings('library_config') || {};
        const processingFee = config.lostBookProcessingFee || 50;
        const bookPrice = (transaction.book as any).price || 0;

        transaction.status = 'lost';
        transaction.returnDate = new Date(); // Date reported lost
        transaction.fineAmount = bookPrice + processingFee;
        transaction.finePaid = false;

        const book = await this.booksService.findOne(transaction.book.toString());
        await this.booksService.update(transaction.book.toString(), {
            totalCopies: Math.max(0, book.totalCopies - 1)
        });

        return transaction.save();
    }

    async reserveBook(bookId: string, userId: string): Promise<Transaction> {
        const user = await this.usersService.findById(userId);
        if (!user || !user.isVerified || !user.isMember) {
            throw new BadRequestException(`Membership Verification Required: Member=${!!user?.isMember}, Verified=${!!user?.isVerified}. Status must be true for both.`);
        }

        const book = await this.booksService.findOne(bookId);
        if (book.availableCopies <= 0) {
            throw new BadRequestException('Asset Unavailable: All copies are currently circulation or on hold.');
        }

        // Check if user already has this book reserved or issued
        const existing = await this.transactionModel.findOne({
            user: userId as any,
            book: bookId as any,
            status: { $in: ['issued', 'reserved'] }
        });
        if (existing) {
            throw new BadRequestException('Duplicate Transaction: You already have this asset in your possession or reserved.');
        }

        const config = await this.settingsService.getSettings('library_config') || {};
        const maxBooks = user.bookCapacity || config.maxBooksPerUser || 3;
        const activeTransactions = await this.transactionModel.countDocuments({
            user: userId as any,
            status: { $in: ['issued', 'reserved'] }
        });

        if (activeTransactions >= maxBooks) {
            throw new BadRequestException(`Capacity Exceeded: You have reached the maximum allowance of ${maxBooks} active assets.`);
        }

        // Reservation expires in 24 hours
        const dueDate = new Date();
        dueDate.setHours(dueDate.getHours() + 24);

        const transaction = new this.transactionModel({
            book: bookId,
            user: userId,
            dueDate,
            status: 'reserved'
        });

        await this.booksService.update(bookId, {
            availableCopies: book.availableCopies - 1,
        });

        return (await transaction.save()).populate(['book', 'user']);
    }

    async payFine(transactionId: string): Promise<Transaction> {
        const transaction = await this.transactionModel.findById(transactionId);
        if (!transaction) throw new NotFoundException('Transaction not found');
        transaction.finePaid = true;
        return transaction.save();
    }

    async cleanupExpiredReservations(): Promise<void> {
        const now = new Date();
        const expiredReservations = await this.transactionModel.find({
            status: 'reserved',
            dueDate: { $lt: now }
        });

        for (const transaction of expiredReservations) {
            transaction.status = 'returned'; // Re-using returned to trigger availability restoration logic
            transaction.returnDate = new Date();

            // Restore book availability
            const bookId = (transaction.book as any)._id || transaction.book;
            const book = await this.booksService.findOne(bookId.toString());
            if (book) {
                await this.booksService.update(bookId.toString(), {
                    availableCopies: book.availableCopies + 1,
                });
            }
            await transaction.save();
        }
    }

    async findAll(): Promise<Transaction[]> {
        await this.cleanupExpiredReservations();
        return this.transactionModel.find().populate(['book', 'user']).sort({ createdAt: -1 }).exec();
    }

    async findByUser(userId: string): Promise<Transaction[]> {
        await this.cleanupExpiredReservations();
        return this.transactionModel.find({ user: userId as any }).populate(['book', 'user']).sort({ createdAt: -1 }).exec();
    }
}
