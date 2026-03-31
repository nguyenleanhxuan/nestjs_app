import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { TokenService } from 'src/modules-system/token/token.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { Reflector } from '@nestjs/core/services/reflector.service';
import { TokenExpiredError } from 'jsonwebtoken';

@Injectable()
export class ProtectGuard implements CanActivate {
  constructor(
    private tokenService: TokenService,
    private prisma: PrismaService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const isPublic = this.reflector.getAllAndOverride<boolean>(
        IS_PUBLIC_KEY,
        [context.getHandler(), context.getClass()],
      );

      console.log('isPublic', isPublic);

      if (isPublic) {
        return true;
      }

      const request = context.switchToHttp().getRequest();

      const { accessToken } = request.cookies;

      if (!accessToken) {
        throw new UnauthorizedException('No access token provided');
      }
      const decode = this.tokenService.verifyAccessToken(accessToken);

      if (
        typeof decode !== 'object' ||
        decode === null ||
        !('userId' in decode)
      ) {
        throw new UnauthorizedException('Invalid access token payload');
      }

      const userId = Number((decode as { userId: unknown }).userId);
      if (!Number.isInteger(userId)) {
        throw new UnauthorizedException('Invalid user ID in token');
      }

      const userExist = await this.prisma.users.findUnique({
        where: {
          user_id: userId,
        },
      });
      if (!userExist) {
        throw new UnauthorizedException('User not found');
      }

      request.user = userExist;

      console.log('ProtectGuard', { cookies: request.cookies });
      return true;
    } catch (error) {
      console.log(error);
      switch (error.constructor) {
        case TokenExpiredError:
          throw new ForbiddenException(error.message);
        default:
          throw new UnauthorizedException('Unauthorized');
      }
    }
  }
}
