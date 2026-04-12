import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { LoginDto } from './login.dto';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { TokenService } from 'src/modules-system/token/token.service';
import { TotpService } from '../totp/totp.service';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private tokenService: TokenService,
    private totpService: TotpService,
  ) {}

  async login(body: LoginDto) {
    const { email, password, token } = body;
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

    if (userExist.totpSecret) {
      if (token) {
        // FE gọi api login lần 2
        const { valid } = await this.totpService.totp.verify(token, {
          secret: userExist.totpSecret,
        });

        if (!valid) {
          throw new BadRequestException('Verify TOTP invalid');
        }
      } else {
        // FE gọi api login lần 1
        console.log('/ FE gọi api login lần 1');
        return { isTotp: true };
      }
    }
    const isPassword = bcrypt.compareSync(password, userExist.password);

    if (!isPassword) {
      throw new BadRequestException('Invalid password');
    }
    const accessToken = this.tokenService.createAccessToken(userExist.user_id);
    const refreshToken = this.tokenService.createRefreshToken(
      userExist.user_id,
    );
    //console.log({ body });
    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  }
  async refreshToken(req: Request) {
    const { accessToken, refreshToken } = req.cookies;

    if (!accessToken) {
      throw new UnauthorizedException('Không có accessToken để kiểm tra');
    }

    if (!refreshToken) {
      throw new UnauthorizedException('Không có refreshToken để kiểm tra.');
    }

    // tại vì accessToken đang bị hết hạn, FE đang muốn làm mới
    // cho nên không được kiểm tra hạn của accessToken { ignoreExpiration: true }
    const decodeAccessToken: any = this.tokenService.verifyAccessToken(
      accessToken,
      {
        ignoreExpiration: true,
      },
    );
    const decodeRefreshToken: any =
      this.tokenService.verifyRefreshToken(refreshToken);

    if (decodeAccessToken.userId !== decodeRefreshToken.userId) {
      throw new UnauthorizedException('Token không hợp lệ..');
    }

    const userExits = await this.prismaService.users.findUnique({
      where: {
        user_id: decodeAccessToken.userId,
      },
    });

    if (!userExits) {
      throw new UnauthorizedException('Không tìm thấy user trong db');
    }

    const accessTokenNew = this.tokenService.createAccessToken(
      userExits.user_id,
    );
    const refreshTokenNew = this.tokenService.createRefreshToken(
      userExits.user_id,
    );

    // thời hạn của refreshToken là 1 ngày

    // Trường hợp 1: trả về cả cặp 2 token (rotate)
    // refreshToken luôn được làm mới: tự động gia hạn thời gian login
    // nếu trong 1 ngày, người dùng này không sử dụng => logout

    // Trường hợp 2: trả về 1 accessToken
    // refreshToken sẽ không được gia hạn
    // đúng 1 ngày người dùng sẽ luôn phải login lại

    // console.log({ accessToken, refreshToken, decodeAccessToken, decodeRefreshToken, userExits });

    return {
      accessToken: accessTokenNew,
      refreshToken: refreshTokenNew,
    };
  }
}
