/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { LoginToUmsResponse } from '../models/LoginToUmsResponse';
import type { PasswordlessLoginRequest } from '../models/PasswordlessLoginRequest';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class PasswordlessLoginRestControllerService {
  /**
   * passwordlessLogin
   * @returns LoginToUmsResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static passwordlessLoginUsingPost({
    loginRequest,
    xTenantId,
  }: {
    /**
     * loginRequest
     */
    loginRequest: PasswordlessLoginRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<LoginToUmsResponse | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/passwordless-login',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: loginRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
