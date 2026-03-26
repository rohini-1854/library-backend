import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Book extends Document {
    @Prop({ required: true, unique: true })
    bookId: string;

    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    author: string;

    @Prop()
    isbn: string;

    @Prop()
    publisher: string;

    @Prop()
    subject: string;

    @Prop()
    description: string;

    @Prop({ default: 1 })
    totalCopies: number;

    @Prop({ default: 1 })
    availableCopies: number;

    @Prop()
    category: string;

    @Prop()
    coverImage: string;
}

export const BookSchema = SchemaFactory.createForClass(Book);
