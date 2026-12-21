import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from '../../entities';
import { PAY_PROVIDER } from './pay-provider';
import { MockPayProvider } from './mock.provider';
import { WechatPayProvider } from './wechat.provider';
import { PaymentsService } from './payments.service';

@Module({
  imports: [TypeOrmModule.forFeature([Payment])],
  providers: [
    {
      provide: PAY_PROVIDER,
      inject: [ConfigService],
      useFactory: (c: ConfigService) =>
        c.get('pay.provider') === 'wechat'
          ? new WechatPayProvider({
              appId: c.get('wx.mpAppId')!,
              mchId: c.get('pay.mchId')!,
              serialNo: c.get('pay.serialNo')!,
              apiV3Key: c.get('pay.apiV3Key')!,
              privateKeyPath: c.get('pay.privateKeyPath')!,
              publicKeyPath: c.get('pay.publicKeyPath')!,
              notifyUrl: c.get('pay.notifyUrl')!,
            })
          : new MockPayProvider(),
    },
    PaymentsService,
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
