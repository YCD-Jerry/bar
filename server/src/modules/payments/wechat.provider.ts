import { createDecipheriv, createSign, createVerify, randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { PayProvider, PrepayInput, RefundInput, RefundResult } from './pay-provider';

export interface WechatPayConfig {
  appId: string; // 小程序 AppID（APP 支付需换成开放平台移动应用 AppID）
  mchId: string;
  serialNo: string; // 商户 API 证书序列号
  apiV3Key: string;
  privateKeyPath: string; // apiclient_key.pem
  publicKeyPath: string; // 微信支付公钥 pub_key.pem
  notifyUrl: string;
}

interface WechatRefund {
  refund_id: string;
  status: 'SUCCESS' | 'PROCESSING' | 'CLOSED' | 'ABNORMAL';
}

const toRefundResult = (r: WechatRefund): RefundResult => ({
  refundId: r.refund_id,
  status: r.status === 'SUCCESS' ? 'success' : r.status === 'PROCESSING' ? 'processing' : 'failed',
  raw: JSON.stringify(r),
});

const BASE = 'https://api.mch.weixin.qq.com';

/**
 * 微信支付 APIv3（直连商户）。参考：https://pay.weixin.qq.com/doc/v3/merchant/4012791897
 * 需要：营业执照 → 微信支付商户号 → 与小程序 AppID 绑定 → 下载 API 证书与微信支付公钥。
 * 只依赖 Node 内置 crypto/fetch，不引第三方 SDK。
 */
export class WechatPayProvider implements PayProvider {
  readonly name = 'wechat';
  private readonly privateKey: string;
  private readonly publicKey: string;

  constructor(private readonly cfg: WechatPayConfig) {
    this.privateKey = readFileSync(cfg.privateKeyPath, 'utf8');
    this.publicKey = cfg.publicKeyPath ? readFileSync(cfg.publicKeyPath, 'utf8') : '';
  }

  private sign(message: string) {
    return createSign('RSA-SHA256').update(message).sign(this.privateKey, 'base64');
  }

  private async request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    const ts = Math.floor(Date.now() / 1000).toString();
    const nonce = randomBytes(16).toString('hex');
    const payload = body ? JSON.stringify(body) : '';
    const signature = this.sign(`${method}\n${path}\n${ts}\n${nonce}\n${payload}\n`);
    const auth = `WECHATPAY2-SHA256-RSA2048 mchid="${this.cfg.mchId}",nonce_str="${nonce}",signature="${signature}",timestamp="${ts}",serial_no="${this.cfg.serialNo}"`;
    const res = await fetch(BASE + path, {
      method,
      headers: { Authorization: auth, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: payload || undefined,
      signal: AbortSignal.timeout(15_000),
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`微信支付请求失败 ${res.status}: ${text}`);
    return (text ? JSON.parse(text) : {}) as T;
  }

  async prepay(input: PrepayInput) {
    const ts = Math.floor(Date.now() / 1000).toString();
    const nonce = randomBytes(16).toString('hex');
    const base = {
      appid: this.cfg.appId,
      mchid: this.cfg.mchId,
      description: input.description.slice(0, 127),
      out_trade_no: input.orderNo,
      notify_url: this.cfg.notifyUrl,
      amount: { total: input.amount, currency: 'CNY' },
    };

    if (input.channel === 'app') {
      const { prepay_id } = await this.request<{ prepay_id: string }>('POST', '/v3/pay/transactions/app', base);
      const sign = this.sign(`${this.cfg.appId}\n${ts}\n${nonce}\n${prepay_id}\n`);
      return { appid: this.cfg.appId, partnerid: this.cfg.mchId, prepayid: prepay_id, package: 'Sign=WXPay', noncestr: nonce, timestamp: ts, sign };
    }

    // 小程序 JSAPI
    if (!input.openid) throw new Error('JSAPI 支付需要 openid');
    const { prepay_id } = await this.request<{ prepay_id: string }>('POST', '/v3/pay/transactions/jsapi', {
      ...base,
      payer: { openid: input.openid },
    });
    const pkg = `prepay_id=${prepay_id}`;
    const paySign = this.sign(`${this.cfg.appId}\n${ts}\n${nonce}\n${pkg}\n`);
    return { timeStamp: ts, nonceStr: nonce, package: pkg, signType: 'RSA', paySign };
  }

  async parseNotify(headers: Record<string, string>, rawBody: string) {
    // 1. 验签（防伪造回调）
    if (!this.publicKey) throw new Error('未配置微信支付公钥，拒绝处理回调');
    const ts = headers['wechatpay-timestamp'];
    const nonce = headers['wechatpay-nonce'];
    const sig = headers['wechatpay-signature'];
    if (!ts || !nonce || !sig) throw new Error('缺少微信支付签名头');
    if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) throw new Error('回调时间戳过期');
    const ok = createVerify('RSA-SHA256').update(`${ts}\n${nonce}\n${rawBody}\n`).verify(this.publicKey, sig, 'base64');
    if (!ok) throw new Error('微信支付回调验签失败');

    // 2. 解密 resource（AES-256-GCM）
    const body = JSON.parse(rawBody) as { resource: { ciphertext: string; nonce: string; associated_data?: string } };
    const buf = Buffer.from(body.resource.ciphertext, 'base64');
    const decipher = createDecipheriv('aes-256-gcm', Buffer.from(this.cfg.apiV3Key), Buffer.from(body.resource.nonce));
    decipher.setAuthTag(buf.subarray(buf.length - 16));
    if (body.resource.associated_data) decipher.setAAD(Buffer.from(body.resource.associated_data));
    const plain = Buffer.concat([decipher.update(buf.subarray(0, buf.length - 16)), decipher.final()]).toString('utf8');
    const data = JSON.parse(plain) as { out_trade_no: string; transaction_id: string; trade_state: string };
    return { orderNo: data.out_trade_no, tradeNo: data.transaction_id, success: data.trade_state === 'SUCCESS', raw: plain };
  }

  async refund(input: RefundInput): Promise<RefundResult> {
    const res = await this.request<WechatRefund>('POST', '/v3/refund/domestic/refunds', {
      out_trade_no: input.orderNo,
      out_refund_no: input.refundNo,
      reason: input.reason.slice(0, 80),
      amount: { refund: input.amount, total: input.total, currency: 'CNY' },
    });
    return toRefundResult(res);
  }

  async queryRefund(refundNo: string): Promise<RefundResult> {
    return toRefundResult(await this.request<WechatRefund>('GET', `/v3/refund/domestic/refunds/${refundNo}`));
  }
}
