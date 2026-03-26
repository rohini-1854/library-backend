
import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { UsersService } from './src/users/user.service';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const usersService = app.get(UsersService);
    
    const users = await usersService.findAll();
    console.log('--- USER DATABASE DUMP ---');
    users.forEach(u => {
        console.log(`ID: ${u._id} | Name: ${u.name} | Reupload: ${u.reuploadRequested} | Reason: ${u.reuploadReason} | Step: ${u.registrationStep}`);
    });
    
    await app.close();
}

bootstrap();
