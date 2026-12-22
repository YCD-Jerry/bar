import { Body, Controller, ForbiddenException, Get, Headers, HttpCode, Param, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsIn, IsInt, IsOptional } from 'class-validator';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser, JwtUser, Public } from '../../common/auth.decorators';
import { orderContact, publicOrder } from '../../common/public-view';
import type { Order } from '../../entities';
import { OrdersService } from './orders.service';
import { PickupService } from './pickup.service';
import { PaymentsService } from '../payments/payments.service';

class CreateOrderDto {
  @IsInt() partyId!: number;
  /** 到店时间，从局的 slots 里选 */
  @IsOptional() @Type(() => Date) @IsDate() arriveAt?: Date;
}
class PrepayDto {
  @IsIn(['jsapi', 'app', 'h5']) channel!: 'jsapi' | 'app' | 'h5';
}

@ApiTags('订单')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService, private readonly pickup: PickupService) {}

  /** 订单详情比列表多两项：组局人联系方式、几点起能点「我到了」 */
  private full(o: Order) {
    return { ...publicOrder(o), contact: orderContact(o), arriveOpensAt: this.pickup.opensAt(o) };
  }

  @Post()
  async create(@CurrentUser() u: JwtUser, @Body() dto: CreateOrderDto) {
    return publicOrder(await this.orders.create(u.sub, dto.partyId, dto.arriveAt));
  }

  @Get()
  async mine(@CurrentUser() u: JwtUser) {
    return (await this.orders.mine(u.sub)).map(publicOrder);
  }

  @Get(':orderNo')
  async detail(@CurrentUser() u: JwtUser, @Param('orderNo') no: string) {
    return this.full(await this.orders.detail(u.sub, no));
  }

  /** 「我到了」 */
  @Post(':orderNo/arrive')
  async arrive(@CurrentUser() u: JwtUser, @Param('orderNo') no: string) {
    return this.full(await this.pickup.arrive(u.sub, no));
  }

  /** 给组局人看的动态码 */
  @Get(':orderNo/code')
  code(@CurrentUser() u: JwtUser, @Param('orderNo') no: string) {
    return this.pickup.code(u.sub, no);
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
