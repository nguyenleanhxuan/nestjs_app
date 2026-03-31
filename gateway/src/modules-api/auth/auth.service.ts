import { BadRequestException, Injectable } from '@nestjs/common';
import { LoginDto } from './login.dto';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { TokenService } from 'src/modules-system/token/token.service';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private tokenService: TokenService,
  ) {}

  async login(body: LoginDto) {
    const { email, password } = body;
    const userExist = await this.prismaService.users.findUnique({
      where: {
        email,
      },
      omit: {
        password: false,
      },
    });

    if (!userExist) {
      throw new BadRequestException('User not found');
    }
    if (!userExist.password) {
      throw new BadRequestException(
        'User has no password. Please login with Google',
      );
    }
    const isPassword = bcrypt.compareSync(password, userExist.password);

    if (!isPassword) {
      throw new BadRequestException('Invalid password');
    }
    const accessToken = this.tokenService.createAccessToken(userExist.user_id);
    const refreshToken = this.tokenService.createRefreshToken(userExist.user_id);
    //console.log({ body });
    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  }
}
