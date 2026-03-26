import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../users/user.schema';

@Schema({ timestamps: true })
export class Feedback extends Document {
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
    user: User;

    @Prop({ type: String, enum: ['report', 'feedback', 'suggestion'], required: true })
    type: string;

    @Prop({ required: true })
    subject: string;

    @Prop({ required: true })
    message: string;

    @Prop({ type: String, enum: ['new', 'read', 'resolved'], default: 'new' })
    status: string;
}

export const FeedbackSchema = SchemaFactory.createForClass(Feedback);
