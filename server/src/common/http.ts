import {
  ArgumentsHost, CallHandler, Catch, ExceptionFilter, ExecutionContext, HttpException,
  Injectable, Logger, NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

/** 统一成功响应：{ code: 0, data, message: 'ok' } */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => ({ code: 0, data: data ?? null, message: 'ok' })));
  }
}

/** 统一失败响应：{ code, message } */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse() as any;
      const message = Array.isArray(body?.message) ? body.message.join('; ') : body?.message ?? exception.message;
      return res.status(status).json({ code: body?.code ?? status, message });
    }
    this.logger.error(exception);
    return res.status(500).json({ code: 500, message: '服务器开小差了' });
  }
}
