/** 支付渠道抽象：Demo 用 mock，上线换 wechat，以后可加支付宝。 */
export interface PrepayInput {
  orderNo: string;
  amount: number; // 分
  description: string;
  openid?: string | null; // 小程序 JSAPI 必填
  channel: 'jsapi' | 'app' | 'h5';
}

export interface NotifyResult {
  orderNo: string;
  tradeNo: string;
  success: boolean;
  raw: string;
}

export interface RefundInput {
  orderNo: string;
  refundNo: string;
  amount: number;
  total: number;
  reason: string;
}

export interface PayProvider {
  readonly name: string;
  /** 返回给前端调起支付所需参数（uni.requestPayment） */
  prepay(input: PrepayInput): Promise<Record<string, unknown>>;
  /** 校验并解析支付回调 */
  parseNotify(headers: Record<string, string>, rawBody: string): Promise<NotifyResult>;
  refund(input: RefundInput): Promise<{ refundId: string; raw: string }>;
}

export const PAY_PROVIDER = Symbol('PAY_PROVIDER');
