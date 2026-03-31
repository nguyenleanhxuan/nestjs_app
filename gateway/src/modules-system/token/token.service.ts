import { BadRequestException, Injectable } from '@nestjs/common';
import { access } from 'fs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class TokenService {
  createAccessToken(userId: number) {
    if (!userId) {
      throw new BadRequestException(
        'User ID is required to create access token',
      );
    }
    const accessToken = jwt.sign(
      { userId },
      process.env.ACCESS_TOKEN_SECRET as string,
      {
        expiresIn: '15m',
      },
    );
    return accessToken;
  }
  createRefreshToken(userId: number) {
    if (!userId) {
      throw new BadRequestException(
        'User ID is required to create refresh token',
      );
    }
    const refreshToken = jwt.sign(
      { userId },
      process.env.REFRESH_TOKEN_SECRET as string,
      {
        expiresIn: '7d',
      },
    );
    return refreshToken;
  }
  verifyAccessToken(token: string, option?: jwt.VerifyOptions) {
    const decode = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET as string,
      option,
    );
    return decode;
  }
  verifyRefreshToken(token: string, option?: jwt.VerifyOptions) {
    const decode = jwt.verify(
      token,
      process.env.REFRESH_TOKEN_SECRET as string,
      option,
    );
    return decode;
  }
}
