import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class CouponService extends BaseService {
    public async create(
        params: Stripe.CouponCreateParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Coupon> {
        return this.invokeApi(this.stripe.coupons.create.bind(this.stripe.coupons), [params], requestOptions);
    }

    public async retrieve(couponId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.Coupon> {
        if (!couponId) {
            throw new BadRequestException('Coupon ID is required');
        }
        return this.invokeApi(this.stripe.coupons.retrieve.bind(this.stripe.coupons), [couponId], requestOptions);
    }

    public async del(couponId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.DeletedCoupon> {
        if (!couponId) {
            throw new BadRequestException('Coupon ID is required');
        }
        return this.invokeApi(this.stripe.coupons.del.bind(this.stripe.coupons), [couponId], requestOptions);
    }
}