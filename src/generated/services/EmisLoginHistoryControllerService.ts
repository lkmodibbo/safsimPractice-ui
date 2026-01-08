/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmisLoginHistoryDto } from '../models/EmisLoginHistoryDto';
import type { Page_EmisLoginHistoryDto_ } from '../models/Page_EmisLoginHistoryDto_';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class EmisLoginHistoryControllerService {
  /**
   * getLoginHistory
   * @returns EmisLoginHistoryDto OK
   * @throws ApiError
   */
  public static getLoginHistoryUsingGet(): CancelablePromise<Array<EmisLoginHistoryDto>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/emis-login-history',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getLoginHistoryPaged
   * @returns Page_EmisLoginHistoryDto_ OK
   * @throws ApiError
   */
  public static getLoginHistoryPagedUsingGet({
    schoolGroupId,
    offset,
    paged,
    pageNumber,
    pageSize,
    sortSorted,
    sortUnsorted,
    unpaged,
  }: {
    /**
     * schoolGroupId
     */
    schoolGroupId: string;
    offset?: number;
    paged?: boolean;
    pageNumber?: number;
    pageSize?: number;
    sortSorted?: boolean;
    sortUnsorted?: boolean;
    unpaged?: boolean;
  }): CancelablePromise<Page_EmisLoginHistoryDto_> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/emis-login-history/paged',
      query: {
        offset: offset,
        paged: paged,
        pageNumber: pageNumber,
        pageSize: pageSize,
        schoolGroupId: schoolGroupId,
        'sort.sorted': sortSorted,
        'sort.unsorted': sortUnsorted,
        unpaged: unpaged,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
