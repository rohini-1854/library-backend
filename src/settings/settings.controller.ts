import { Controller, Get, Patch, Body, Param } from '@nestjs/common';
import { SettingsService } from './settings.service';

@Controller('settings')
export class SettingsController {
    constructor(private readonly settingsService: SettingsService) { }

    @Get()
    async getAllSettings() {
        return this.settingsService.getAllSettings();
    }

    @Get(':key')
    async getSettings(@Param('key') key: string) {
        return this.settingsService.getSettings(key);
    }

    @Patch(':key')
    async updateSettings(@Param('key') key: string, @Body() body: any) {
        return this.settingsService.updateSettings(key, body.value);
    }
}
