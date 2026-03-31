import { Controller, Get, Post, Query, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Body } from '@nestjs/common';
import { LoginDto } from './login.dto';
import type { Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { User } from 'src/common/decorators/user.decorator';

@Controller('/auth')
export class AuthController {
  constructor(private authService: AuthService) {}
  @Post('/login')
  @Public()
  async login(
    @Body()
    body: LoginDto,

    @Res({ passthrough: true })
    res: Response,
  ) {
    const result = await this.authService.login(body);
    res.cookie('accessToken', result.accessToken);
    res.cookie('refreshToken', result.refreshToken);

    return true;
  }

  @Get('get-info')
  async getInfo(@User() user) {
    console.log('getInfo', user);
    return 'Chua xay api nha';
  }
}
