/** Attach `rawBody` via `NestFactory.create(AppModule, { rawBody: true })`. */
export interface RawBodyRequest {
    rawBody?: Buffer;
}