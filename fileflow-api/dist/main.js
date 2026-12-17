import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { NodeAdapter } from '@nestjs/platform-node';
import cookieParser from 'cookie-parser';
async function bootstrap() {
    const app = await NestFactory.create(AppModule, new NodeAdapter());
    app.use(cookieParser());
    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
//# sourceMappingURL=main.js.map