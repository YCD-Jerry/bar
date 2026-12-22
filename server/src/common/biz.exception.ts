import { HttpException, HttpStatus } from '@nestjs/common';

/** 业务异常：前端拿到 { code, message }，code 非 0 即失败。 */
export class BizException extends HttpException {
  constructor(public readonly bizCode: number, message: string, status = HttpStatus.BAD_REQUEST) {
    super({ code: bizCode, message }, status);
  }
}

export const ErrorCode = {
  PARTY_NOT_FOUND: 40401,
  PARTY_NOT_JOINABLE: 40001,
  PARTY_FULL: 40002,
  ALREADY_JOINED: 40003,
  ORDER_NOT_FOUND: 40402,
  ORDER_STATE: 40004,
  SMS_CODE_INVALID: 40005,
  PICKUP_CODE_INVALID: 40006,
  ORGANIZER_NOT_APPROVED: 40301,
  FORBIDDEN: 40300,
} as const;
