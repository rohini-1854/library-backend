import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true })
    name: string;

    @Prop({ type: String, enum: ['user', 'admin'], default: 'user' })
    role: string;

    @Prop({ default: false })
    isMember: boolean;

    @Prop({ type: String, enum: ['district', 'standard'], default: 'standard' })
    membershipType: string;

    @Prop({ type: String })
    idProofUrl: string;

    @Prop({ type: String })
    idProofBackUrl: string;

    @Prop({ type: String })
    photoUrl: string;

    @Prop({ default: false })
    docsSubmitted: boolean;

    @Prop({ default: false })
    isVerified: boolean; // set by admin after address match

    @Prop({ type: Number, enum: [1, 2, 3], default: 3 })
    bookCapacity: number;

    @Prop()
    membershipExpiry: Date;

    @Prop({ default: 10 })
    depositAmount: number;

    // --- New Fields for Membership Form ---
    @Prop()
    parentsName: string;

    @Prop()
    address: string;

    @Prop()
    dob: Date;

    @Prop()
    phoneNumber: string;

    @Prop({ type: String, enum: ['online', 'cash'], default: 'online' })
    paymentMode: string;

    @Prop({ type: String, enum: ['paid', 'pending'], default: 'pending' })
    paymentStatus: string;

    @Prop({ type: { lat: Number, lng: Number } })
    location: { lat: number; lng: number };

    @Prop()
    gpsAddress: string;

    @Prop({ type: Number })
    distanceKm: number;

    @Prop({ default: 1 })
    registrationStep: number;

    @Prop()
    aadhaarAddress: string;

    @Prop({ unique: true, sparse: true })
    membershipId: string;

    @Prop({ default: false })
    reuploadRequested: boolean;

    @Prop()
    reuploadReason: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
