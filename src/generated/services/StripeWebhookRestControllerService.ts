/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class StripeWebhookRestControllerService {
  /**
   * handleStripeWebhook
   * @returns any OK
   * @throws ApiError
   */
  public static handleStripeWebhookUsingPost({
    stripeSignature,
  }: {
    /**
     * Stripe-Signature
     */
    stripeSignature: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/webhooks/stripe',
      headers: {
        'Stripe-Signature': stripeSignature,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
