import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC, JwtUser, ROLES } from './auth.decorators';
import { UserRole } from './enums';

/** 全局守卫：校验 JWT + 角色。管理员可访问所有角色接口。 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const targets = [ctx.getHandler(), ctx.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets);
    const req = ctx.switchToHttp().getRequest();
    const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');

    if (token) {
      try {
        req.user = await this.jwt.verifyAsync<JwtUser>(token);
      } catch {
        if (!isPublic) throw new UnauthorizedException('登录已过期，请重新登录');
      }
    }
    if (isPublic) return true;
    if (!req.user) throw new UnauthorizedException('请先登录');

    const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES, targets);
    if (roles?.length && req.user.role !== UserRole.ADMIN && !roles.includes(req.user.role)) {
      throw new ForbiddenException('无权限');
    }
    return true;
  }
}
