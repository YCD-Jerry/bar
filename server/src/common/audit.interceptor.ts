import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { tap } from 'rxjs';
import { AdminAuditLog } from '../entities/audit-log.entity';

const SENSITIVE = /password|secret|token|code/i;

/** 挂在管理后台控制器上：非 GET 请求成功后写一条操作日志 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    if (req.method === 'GET' || !req.user) return next.handle();
    return next.handle().pipe(
      tap(() => {
        const body = Object.fromEntries(Object.entries(req.body ?? {}).filter(([k]) => !SENSITIVE.test(k)));
        void this.ds.getRepository(AdminAuditLog).save({
          adminId: req.user.sub,
          action: `${req.method} ${req.originalUrl ?? req.url}`.slice(0, 128),
          detail: { params: req.params, body },
          ip: String(req.headers['x-forwarded-for'] ?? req.ip ?? '').slice(0, 64),
        });
      }),
    );
  }
}
