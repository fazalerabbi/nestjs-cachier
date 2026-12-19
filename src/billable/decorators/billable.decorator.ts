import { SetMetadata } from '@nestjs/common';

export const BILLABLE_METADATA_KEY = 'nestjs-cashier:billable';

/** Marks a class as a billable entity (metadata for tooling / docs). */
export const Billable = (): ClassDecorator => SetMetadata(BILLABLE_METADATA_KEY, true);