import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Book } from '../books/book.schema';
import { User } from '../users/user.schema';

@Schema({ timestamps: true })
export class Transaction extends Document {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Book', required: true })
    book: Book;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
    user: User;

    @Prop({ default: Date.now })
    issueDate: Date;

    @Prop({ required: true })
    dueDate: Date;

    @Prop()
    returnDate: Date;

    @Prop({ default: 0 })
    fineAmount: number;

    @Prop({ default: false })
    finePaid: boolean;

    @Prop({ type: String, enum: ['issued', 'returned', 'lost', 'reserved'], default: 'issued' })
    status: string;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);
