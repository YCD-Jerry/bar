import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { UserRole } from './enums';
import { Perm } from './permissions';

export const IS_PUBLIC = 'isPublic';
/** 不需要登录的接口 */
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const ROLES = 'roles';
/** 限定角色，例如 @Roles(UserRole.ORGANIZER) */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES, roles);

export interface JwtUser {
  sub: number;
  role: UserRole;
}
/** 在控制器里拿当前登录用户：@CurrentUser() user: JwtUser */
export const CurrentUser = createParamDecorator((_d, ctx: ExecutionContext): JwtUser => {
  return ctx.switchToHttp().getRequest().user;
});

export const PERMS = 'perms';
/** 管理后台接口所需权限点，例如 @RequirePerm(Perm.STATS_VIEW)。会实时查库，撤销权限立即生效。 */
export const RequirePerm = (...perms: Perm[]) => SetMetadata(PERMS, perms);
