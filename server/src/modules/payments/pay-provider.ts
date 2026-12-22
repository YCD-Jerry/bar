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

/** success 钱已退回；processing 渠道已受理、还没到账；failed 渠道明确失败，需要人工处理 */
export interface RefundResult {
  refundId: string;
  status: 'success' | 'processing' | 'failed';
  raw: string;
}

export interface PayProvider {
  readonly name: string;
  /** 返回给前端调起支付所需参数（uni.requestPayment） */
  prepay(input: PrepayInput): Promise<Record<string, unknown>>;
  /** 校验并解析支付回调 */
  parseNotify(headers: Record<string, string>, rawBody: string): Promise<NotifyResult>;
  /** 发起退款。同一个 refundNo 重复调用不会重复退钱 */
  refund(input: RefundInput): Promise<RefundResult>;
  queryRefund(refundNo: string): Promise<RefundResult>;
}

export const PAY_PROVIDER = Symbol('PAY_PROVIDER');
