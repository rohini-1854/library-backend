import { Controller, Get, Post, Body, Param, Patch, UseGuards, Request } from '@nestjs/common';
import { FeedbackService } from './feedback.service';

@Controller('feedback')
export class FeedbackController {
    constructor(private readonly feedbackService: FeedbackService) { }

    @Post()
    create(@Body() body: any) {
        // We expect userId to be passed or extracted from token
        return this.feedbackService.create(body.userId, body);
    }

    @Get()
    findAll() {
        return this.feedbackService.findAll();
    }

    @Get('public')
    findPublic() {
        return this.feedbackService.findPublic();
    }

    @Patch(':id/status')
    updateStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.feedbackService.updateStatus(id, status);
    }
}
