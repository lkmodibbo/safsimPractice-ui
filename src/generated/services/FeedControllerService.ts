/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FeedDto } from '../models/FeedDto';
import type { FeedReactionRequest } from '../models/FeedReactionRequest';
import type { FeedReactionResponse } from '../models/FeedReactionResponse';
import type { PaginatedLiteResponse_FeedDto_ } from '../models/PaginatedLiteResponse_FeedDto_';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class FeedControllerService {
  /**
   * getGroupFeeds
   * @returns PaginatedLiteResponse_FeedDto_ OK
   * @throws ApiError
   */
  public static getGroupFeedsUsingGet({
    feedGroupId,
    xTenantId,
    endDate,
    limit = 10,
    offset,
    search,
    startDate,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
    /**
     * endDate
     */
    endDate?: string;
    /**
     * limit
     */
    limit?: number;
    /**
     * offset
     */
    offset?: number;
    /**
     * search
     */
    search?: string;
    /**
     * startDate
     */
    startDate?: string;
  }): CancelablePromise<PaginatedLiteResponse_FeedDto_> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feeds/feed-groups/{feedGroupId}',
      path: {
        feedGroupId: feedGroupId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      query: {
        endDate: endDate,
        limit: limit,
        offset: offset,
        search: search,
        startDate: startDate,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * postFeed
   * @returns FeedDto OK
   * @returns any Created
   * @throws ApiError
   */
  public static postFeedUsingPost({
    feedGroupId,
    file,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
    file?: Blob;
  }): CancelablePromise<FeedDto | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/feeds/feed-groups/{feedGroupId}',
      path: {
        feedGroupId: feedGroupId,
      },
      formData: {
        file: file,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * updateFeedReaction
   * @returns FeedReactionResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static updateFeedReactionUsingPut({
    feedReactionRequest,
    reactionId,
  }: {
    /**
     * feedReactionRequest
     */
    feedReactionRequest: FeedReactionRequest;
    /**
     * reactionId
     */
    reactionId: string;
  }): CancelablePromise<FeedReactionResponse | any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/feeds/reactions/{reactionId}',
      path: {
        reactionId: reactionId,
      },
      body: feedReactionRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteFeedReaction
   * @returns any OK
   * @throws ApiError
   */
  public static deleteFeedReactionUsingDelete({
    reactionId,
  }: {
    /**
     * reactionId
     */
    reactionId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/feeds/reactions/{reactionId}',
      path: {
        reactionId: reactionId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }

  /**
   * getUserFeeds
   * @returns FeedDto OK
   * @throws ApiError
   */
  public static getUserFeedsUsingGet({
    userId,
    xTenantId,
  }: {
    /**
     * userId
     */
    userId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<Array<FeedDto>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feeds/users/{userId}',
      path: {
        userId: userId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getFeed
   * @returns FeedDto OK
   * @throws ApiError
   */
  public static getFeedUsingGet({
    feedId,
  }: {
    /**
     * feedId
     */
    feedId: string;
  }): CancelablePromise<FeedDto> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feeds/{feedId}',
      path: {
        feedId: feedId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * updateFeed
   * @returns FeedDto OK
   * @returns any Created
   * @throws ApiError
   */
  public static updateFeedUsingPut({
    feedId,
    file,
  }: {
    /**
     * feedId
     */
    feedId: string;
    file?: Blob;
  }): CancelablePromise<FeedDto | any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/feeds/{feedId}',
      path: {
        feedId: feedId,
      },
      formData: {
        file: file,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteFeed
   * @returns any OK
   * @throws ApiError
   */
  public static deleteFeedUsingDelete({
    feedId,
  }: {
    /**
     * feedId
     */
    feedId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/feeds/{feedId}',
      path: {
        feedId: feedId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }

  /**
   * getFeedReactions
   * @returns FeedReactionResponse OK
   * @throws ApiError
   */
  public static getFeedReactionsUsingGet({
    feedId,
  }: {
    /**
     * feedId
     */
    feedId: string;
  }): CancelablePromise<Array<FeedReactionResponse>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feeds/{feedId}/reactions',
      path: {
        feedId: feedId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * addFeedReaction
   * @returns FeedReactionResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static addFeedReactionUsingPost({
    feedId,
    feedReactionRequest,
  }: {
    /**
     * feedId
     */
    feedId: string;
    /**
     * feedReactionRequest
     */
    feedReactionRequest: FeedReactionRequest;
  }): CancelablePromise<FeedReactionResponse | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/feeds/{feedId}/reactions',
      path: {
        feedId: feedId,
      },
      body: feedReactionRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
