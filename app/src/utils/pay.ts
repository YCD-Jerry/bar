import { api } from '@/api';

/**
 * 跨端支付：
 *  - 后端 PAY_PROVIDER=mock：直接调模拟支付接口（Demo）
 *  - 小程序：uni.requestPayment（JSAPI 参数）
 *  - APP：uni.requestPayment（orderInfo = APP 支付参数），需在 manifest 配置微信支付 SDK
 */
export async function payOrder(orderNo: string) {
  let channel: 'jsapi' | 'app' | 'h5' = 'h5';
  // #ifdef MP-WEIXIN
  channel = 'jsapi';
  // #endif
  // #ifdef APP-PLUS
  channel = 'app';
  // #endif

  const { provider, params } = await api.prepay(orderNo, channel);
  if (provider === 'mock') {
    await api.mockPay(orderNo);
    return;
  }
  await new Promise<void>((resolve, reject) => {
    uni.requestPayment({
      provider: 'wxpay',
      ...(channel === 'app' ? { orderInfo: params } : params),
      success: () => resolve(),
      fail: (e: any) => reject(e),
    } as any);
  });
}
