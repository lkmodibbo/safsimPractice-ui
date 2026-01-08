/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RevenueBreakdownByMonthProjection } from '../models/RevenueBreakdownByMonthProjection';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class SystemOverviewControllerService {
  /**
   * getFinanceAnalysis
   * @returns RevenueBreakdownByMonthProjection OK
   * @throws ApiError
   */
  public static getFinanceAnalysisUsingGet({
    currencyType,
    sessionId,
  }: {
    /**
     * currency-type
     */
    currencyType: 'AUD' | 'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD';
    /**
     * sessionId
     */
    sessionId?: string;
  }): CancelablePromise<Array<RevenueBreakdownByMonthProjection>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/emis/system-overview/revenue-stats',
      query: {
        'currency-type': currencyType,
        sessionId: sessionId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getSchoolAndUserStats
   * @returns any OK
   * @throws ApiError
   */
  public static getSchoolAndUserStatsUsingGet({
    countryCode,
  }: {
    /**
     * country-code
     */
    countryCode?: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/emis/system-overview/users-stats',
      query: {
        'country-code': countryCode,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
