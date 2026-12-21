import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { IS_PUBLIC, JwtUser, PERMS, ROLES } from './auth.decorators';
import { UserRole } from './enums';
import { hasPerm, Perm } from './permissions';
import { User } from '../entities/user.entity';

/**
 * 全局守卫：
 *  1. 校验 JWT
 *  2. @Roles：角色校验（管理员可访问所有角色接口）
 *  3. @RequirePerm：管理后台权限点校验（实时查库，撤销立即生效；封禁的管理员也会被拦）
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector, private readonly ds: DataSource) {}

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

    const perms = this.reflector.getAllAndOverride<Perm[]>(PERMS, targets);
    // @RequirePerm() 不带参数 = 任意管理员可访问
    if (perms) {
      const me = await this.ds.getRepository(User).findOneBy({ id: req.user.sub });
      if (!me || me.banned || me.role !== UserRole.ADMIN || !perms.every((p) => hasPerm(me.adminRole, p))) {
        throw new ForbiddenException('没有该后台权限');
      }
      req.admin = me;
    }
    return true;
  }
}
