import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SettingsService } from './settings.service';
import { SettingsController } from './settings.controller';
import { Setting, SettingSchema } from './settings.schema';

@Global()
@Module({
    imports: [
        MongooseModule.forFeature([{ name: Setting.name, schema: SettingSchema }])
    ],
    providers: [SettingsService],
    controllers: [SettingsController],
    exports: [SettingsService]
})
export class SettingsModule { }
