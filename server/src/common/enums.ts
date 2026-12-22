export enum UserRole {
  USER = 'user', // C 端用户
  ORGANIZER = 'organizer', // B 端组局人（酒吧营销）
  ADMIN = 'admin', // 平台运营
}

export enum OrganizerStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/** 局的状态机：open → full ⇄ open → confirmed → finished；任意未结束状态 → cancelled */
export enum PartyStatus {
  OPEN = 'open', // 招募中
  FULL = 'full', // 已满员（若有人未付款超时，会回到 open）
  CONFIRMED = 'confirmed', // 已成局（已付款人数 ≥ 最低人数，并已截止/组局人确认）
  CANCELLED = 'cancelled', // 未成局/组局人取消，已付款全部原路退款
  FINISHED = 'finished', // 活动已结束，营销收入可结算
}

export enum OrderStatus {
  PENDING = 'pending', // 待支付（占座）
  PAID = 'paid',
  CANCELLED = 'cancelled', // 未付款取消/超时
  REFUNDING = 'refunding', // 退款处理中：已受理，但钱还没确认退回
  REFUNDED = 'refunded', // 支付渠道确认退款成功
  COMPLETED = 'completed',
}

export enum PaymentType {
  PAY = 'pay',
  REFUND = 'refund',
}

export enum LedgerType {
  INCOME = 'income', // 每位用户付款后，营销应得
  REVERSAL = 'reversal', // 退款冲回
}

export enum LedgerStatus {
  PENDING = 'pending', // 活动未结束，冻结中
  AVAILABLE = 'available', // 可提现
  WITHDRAWN = 'withdrawn',
}

export enum AfterSaleStatus {
  OPEN = 'open',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}
