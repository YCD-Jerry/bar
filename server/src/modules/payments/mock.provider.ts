import { PayProvider, PrepayInput, RefundInput, RefundResult } from './pay-provider';

/** 本地模拟支付：前端拿到 mock=true 后调用 POST /payments/mock/confirm 模拟支付成功 */
export class MockPayProvider implements PayProvider {
  readonly name = 'mock';

  async prepay(input: PrepayInput) {
    return { mock: true, orderNo: input.orderNo, amount: input.amount };
  }

  async parseNotify(_h: Record<string, string>, rawBody: string) {
    const body = JSON.parse(rawBody) as { orderNo: string };
    return { orderNo: body.orderNo, tradeNo: `MOCK${Date.now()}`, success: true, raw: rawBody };
  }

  async refund(input: RefundInput): Promise<RefundResult> {
    return { refundId: `MOCKREFUND${Date.now()}`, status: 'success', raw: JSON.stringify(input) };
  }

  async queryRefund(refundNo: string): Promise<RefundResult> {
    return { refundId: `MOCK${refundNo}`, status: 'success', raw: '{}' };
  }
}
