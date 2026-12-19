import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class PromotionCodeService extends BaseService {
    public async create(
        params: Stripe.PromotionCodeCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PromotionCode> {
        return this.invokeApi(
            this.stripe.promotionCodes.create.bind(this.stripe.promotionCodes),
            [params],
            requestOptions,
        );
    }

    public async retrieve(
        promotionCodeId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PromotionCode> {
        if (!promotionCodeId) {
            throw new BadRequestException('Promotion code ID is required');
        }
        return this.invokeApi(
            this.stripe.promotionCodes.retrieve.bind(this.stripe.promotionCodes),
            [promotionCodeId],
            requestOptions,
        );
    }

    public async list(
        params: Stripe.PromotionCodeListParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.PromotionCode>> {
        return this.invokeApi(
            this.stripe.promotionCodes.list.bind(this.stripe.promotionCodes),
            [params],
            requestOptions,
        );
    }
}