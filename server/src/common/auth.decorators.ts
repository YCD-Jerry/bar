import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { UserRole } from './enums';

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
