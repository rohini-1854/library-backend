import { Controller, Post, Body, UnauthorizedException, Get, UseGuards, Request, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    async register(@Body() userData: any) {
        return this.authService.register(userData);
    }

    @Post('login')
    async login(@Body() body: any) {
        const user = await this.authService.validateUser(body.email, body.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return this.authService.login(user);
    }

    @Get('users')
    async getUsers() {
        return this.authService.findAllUsers();
    }

    @Get('profile/:id')
    async getProfile(@Param('id') id: string) {
        return this.authService.getProfile(id);
    }

    @Post('membership/:id')
    async updateMembership(@Param('id') id: string, @Body() data: any) {
        return this.authService.updateMembership(id, data);
    }

    @Delete('user/:id')
    async deleteUser(@Param('id') id: string) {
        return this.authService.deleteUser(id);
    }    // --- REGISTRATION FLOW ROUTES ---

    @Post('registration/step1/:id')
    async verifyLocation(@Param('id') id: string, @Body() body: { lat: number, lng: number, gpsAddress?: string }) {
        return this.authService.verifyLocation(id, body.lat, body.lng, body.gpsAddress);
    }

    @Post('registration/step2/:id')
    async submitPersonalDetails(@Param('id') id: string, @Body() details: any) {
        return this.authService.submitPersonalDetails(id, details);
    }

    @Post('registration/step3/:id')
    async submitDocuments(@Param('id') id: string, @Body() docs: any) {
        return this.authService.submitDocuments(id, docs);
    }

    @Post('registration/step4/:id')
    async completeRegistration(@Param('id') id: string, @Body() paymentData: any) {
        return this.authService.completeRegistration(id, paymentData);
    }
}
