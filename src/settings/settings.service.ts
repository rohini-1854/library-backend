import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Setting, SettingDocument } from './settings.schema';

@Injectable()
export class SettingsService implements OnModuleInit {
    constructor(@InjectModel(Setting.name) private settingModel: Model<SettingDocument>) { }

    async onModuleInit() {
        await this.initializeSettings();
    }

    private async initializeSettings() {
        const defaultSettings = [
            {
                key: 'library_config',
                value: {
                    fineRatePerDay: 5,
                    standardBorrowDays: 14,
                    maxBooksPerUser: 3,
                    securityDepositRegular: 100,
                    securityDepositSingle: 50,
                    lostBookProcessingFee: 50
                },
                description: 'Global Library Operational Parameters'
            }
        ];

        for (const setting of defaultSettings) {
            const exists = await this.settingModel.findOne({ key: setting.key });
            if (!exists) {
                await new this.settingModel(setting).save();
                console.log(`Initialized default setting: ${setting.key}`);
            }
        }
    }

    async getSettings(key: string): Promise<any> {
        const setting = await this.settingModel.findOne({ key });
        return setting ? setting.value : null;
    }

    async getAllSettings(): Promise<Setting[]> {
        return this.settingModel.find().exec();
    }

    async updateSettings(key: string, value: any): Promise<Setting> {
        return this.settingModel.findOneAndUpdate(
            { key },
            { value },
            { new: true, upsert: true }
        ).exec();
    }
}
