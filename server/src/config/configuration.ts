/** 固定验证码的测试管理员。只给开发和测试环境用：验证码写死等于没锁门，所以正式环境配了就不让启动。 */
function testLogin() {
  const phone = process.env.TEST_LOGIN_PHONE ?? '';
  const code = process.env.TEST_LOGIN_CODE ?? '';
  if (!phone || !code) return null;
  if (process.env.NODE_ENV === 'production') throw new Error('正式环境不能配置 TEST_LOGIN_PHONE / TEST_LOGIN_CODE，请删掉再启动');
  return { phone, code };
}

/**
 * 统一读取环境变量。所有金额单位均为「分」，避免浮点误差。
 */
export default () => ({
  env: process.env.NODE_ENV ?? 'development',
  testLogin: testLogin(),
  port: parseInt(process.env.PORT ?? '3000', 10),
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  db: {
    type: (process.env.DB_TYPE ?? 'mysql') as 'mysql' | 'better-sqlite3',
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: parseInt(process.env.DB_PORT ?? '3306', 10),
    user: process.env.DB_USER ?? 'zuju',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME ?? 'zuju',
    sync: (process.env.DB_SYNC ?? 'true') === 'true',
    ssl: process.env.DB_SSL === 'true',
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  },
  redisUrl: process.env.REDIS_URL ?? '',
  pricing: {
    quoteDefault: parseInt(process.env.PRICE_QUOTE_DEFAULT ?? '10000', 10),
    quoteMax: parseInt(process.env.PRICE_QUOTE_MAX ?? '200000', 10),
    serviceFee: parseInt(process.env.PRICE_SERVICE_FEE ?? '3800', 10),
    organizerFeePerHead: parseInt(process.env.ORGANIZER_FEE_PER_HEAD ?? '0', 10),
    payTimeoutMin: parseInt(process.env.ORDER_PAY_TIMEOUT_MIN ?? '15', 10),
  },
  arrival: {
    codeTtlSec: parseInt(process.env.ARRIVAL_CODE_TTL_SEC ?? '60', 10),
    earlyMin: parseInt(process.env.ARRIVAL_EARLY_MIN ?? '120', 10),
    waitHintMin: parseInt(process.env.ARRIVAL_WAIT_HINT_MIN ?? '10', 10),
    maxFails: parseInt(process.env.ARRIVAL_MAX_FAILS ?? '20', 10),
  },
  autoApproveOrganizer: (process.env.AUTO_APPROVE_ORGANIZER ?? 'true') === 'true',
  wx: {
    mpAppId: process.env.WX_MP_APPID ?? '',
    mpSecret: process.env.WX_MP_SECRET ?? '',
  },
  pay: {
    provider: (process.env.PAY_PROVIDER ?? 'mock') as 'mock' | 'wechat',
    mchId: process.env.WXPAY_MCHID ?? '',
    serialNo: process.env.WXPAY_SERIAL_NO ?? '',
    apiV3Key: process.env.WXPAY_API_V3_KEY ?? '',
    privateKeyPath: process.env.WXPAY_PRIVATE_KEY_PATH ?? '',
    notifyUrl: process.env.WXPAY_NOTIFY_URL ?? '',
    publicKeyPath: process.env.WXPAY_PUBLIC_KEY_PATH ?? '',
  },
});
