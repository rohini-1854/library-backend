import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Feedback } from './feedback.schema';

@Injectable()
export class FeedbackService {
    constructor(@InjectModel(Feedback.name) private feedbackModel: Model<Feedback>) { }

    async create(userId: string, data: any): Promise<Feedback> {
        const feedback = new this.feedbackModel({
            ...data,
            user: userId,
        });
        return feedback.save();
    }

    async findAll(): Promise<Feedback[]> {
        return this.feedbackModel.find().populate('user', 'name email').sort({ createdAt: -1 }).exec();
    }

    async findPublic(): Promise<Feedback[]> {
        return this.feedbackModel.find({ status: 'resolved', type: { $ne: 'report' } })
            .populate('user', 'name')
            .limit(6)
            .sort({ createdAt: -1 })
            .exec();
    }

    async updateStatus(id: string, status: string): Promise<Feedback | null> {
        return this.feedbackModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
    }
}
