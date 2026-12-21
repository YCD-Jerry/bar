import { PayProvider, PrepayInput, RefundInput } from './pay-provider';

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

  async refund(input: RefundInput) {
    return { refundId: `MOCKREFUND${Date.now()}`, raw: JSON.stringify(input) };
  }
}
