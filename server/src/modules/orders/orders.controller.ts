import { Body, Controller, ForbiddenException, Get, Headers, HttpCode, Param, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt } from 'class-validator';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser, JwtUser, Public } from '../../common/auth.decorators';
import { publicOrder } from '../../common/public-view';
import { OrdersService } from './orders.service';
import { PaymentsService } from '../payments/payments.service';

class CreateOrderDto {
  @IsInt() partyId!: number;
}
class PrepayDto {
  @IsIn(['jsapi', 'app', 'h5']) channel!: 'jsapi' | 'app' | 'h5';
}

@ApiTags('订单')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  async create(@CurrentUser() u: JwtUser, @Body() dto: CreateOrderDto) {
    return publicOrder(await this.orders.create(u.sub, dto.partyId));
  }

  @Get()
  async mine(@CurrentUser() u: JwtUser) {
    return (await this.orders.mine(u.sub)).map(publicOrder);
  }

  @Get(':orderNo')
  async detail(@CurrentUser() u: JwtUser, @Param('orderNo') no: string) {
    return publicOrder(await this.orders.detail(u.sub, no));
  }

  @Post(':orderNo/pay')
  pay(@CurrentUser() u: JwtUser, @Param('orderNo') no: string, @Body() dto: PrepayDto) {
    return this.orders.prepay(u.sub, no, dto.channel);
  }

  @Post(':orderNo/cancel')
  async cancel(@CurrentUser() u: JwtUser, @Param('orderNo') no: string) {
    const order = await this.orders.cancelByUser(u.sub, no);
    return order && publicOrder(order);
  }
}

@ApiTags('支付回调')
@Controller('payments')
export class PaymentNotifyController {
  constructor(
    private readonly orders: OrdersService,
    private readonly payments: PaymentsService,
    private readonly config: ConfigService,
  ) {}

  /** 微信支付结果通知（在商户平台配置为 WXPAY_NOTIFY_URL） */
  @Public()
  @Post('wechat/notify')
  @HttpCode(200)
  async wechatNotify(@Req() req: RawBodyRequest<Request>, @Headers() headers: Record<string, string>) {
    const result = await this.payments.parseNotify(headers, req.rawBody?.toString('utf8') ?? '');
    if (result.success) await this.orders.markPaid(result.orderNo, result.tradeNo, result.raw);
    return { code: 'SUCCESS', message: '成功' };
  }

  /** 仅 PAY_PROVIDER=mock 时可用：模拟支付成功 */
  @Post('mock/confirm/:orderNo')
  async mockConfirm(@CurrentUser() u: JwtUser, @Param('orderNo') no: string) {
    if (this.payments.providerName !== 'mock' || this.config.get('env') === 'production') throw new ForbiddenException();
    const order = await this.orders.detail(u.sub, no);
    const r = await this.payments.parseNotify({}, JSON.stringify({ orderNo: order.orderNo }));
    return publicOrder(await this.orders.markPaid(r.orderNo, r.tradeNo, r.raw));
  }
}
