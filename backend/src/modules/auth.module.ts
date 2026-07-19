import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../config/configuration';
import { LoginUseCase } from '../application/auth/use-cases/login.use-case';
import { GetMeUseCase } from '../application/auth/use-cases/get-me.use-case';
import { AuthController } from '../presentation/http/auth.controller';
import { JwtStrategy } from '../infrastructure/auth/jwt.strategy';
import { UserRepository } from '../infrastructure/prisma/user.repository';
import { USER_REPOSITORY } from '../application/ports/repository.tokens';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig, true>) => {
        const jwt = configService.get('jwt', { infer: true });
        return { secret: jwt.secret, signOptions: { expiresIn: jwt.expiresIn } };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    GetMeUseCase,
    JwtStrategy,
    { provide: USER_REPOSITORY, useClass: UserRepository }
  ],
  exports: [JwtModule, PassportModule],
})
export class AuthModule {}
