import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { TransactionsService } from './transactions.service';

@Controller('transactions')
export class TransactionsController {
    constructor(private readonly transactionsService: TransactionsService) { }

    @Post('issue')
    issueBook(@Body() body: { bookId: string; userId: string }) {
        return this.transactionsService.issueBook(body.bookId, body.userId);
    }

    @Post('reserve')
    reserveBook(@Body() body: { bookId: string; userId: string }) {
        return this.transactionsService.reserveBook(body.bookId, body.userId);
    }

    @Post('return/:id')
    returnBook(@Param('id') id: string) {
        return this.transactionsService.returnBook(id);
    }

    @Post('report-lost/:id')
    reportLostBook(@Param('id') id: string) {
        return this.transactionsService.reportLostBook(id);
    }

    @Post('pay-fine/:id')
    payFine(@Param('id') id: string) {
        return this.transactionsService.payFine(id);
    }

    @Get('history')
    findAll() {
        return this.transactionsService.findAll();
    }

    @Get('history/:userId')
    findByUser(@Param('userId') userId: string) {
        return this.transactionsService.findByUser(userId);
    }
}
