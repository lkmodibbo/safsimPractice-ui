/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FeedCommentRequest } from '../models/FeedCommentRequest';
import type { FeedCommentResponse } from '../models/FeedCommentResponse';
import type { FeedCommentThreadResponse } from '../models/FeedCommentThreadResponse';
import type { UpdateFeedCommentRequest } from '../models/UpdateFeedCommentRequest';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class FeedCommentControllerService {
  /**
   * postFeedComment
   * @returns FeedCommentResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static postFeedCommentUsingPost({
    feedCommentRequest,
    feedId,
  }: {
    /**
     * feedCommentRequest
     */
    feedCommentRequest: FeedCommentRequest;
    /**
     * feedId
     */
    feedId: string;
  }): CancelablePromise<FeedCommentResponse | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/feed-comments/feeds/{feedId}',
      path: {
        feedId: feedId,
      },
      body: feedCommentRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getFeedCommentThread
   * @returns FeedCommentThreadResponse OK
   * @throws ApiError
   */
  public static getFeedCommentThreadUsingGet({
    feedId,
  }: {
    /**
     * feedId
     */
    feedId: string;
  }): CancelablePromise<Array<FeedCommentThreadResponse>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feed-comments/feeds/{feedId}/thread',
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
   * getCommentReplies
   * @returns FeedCommentResponse OK
   * @throws ApiError
   */
  public static getCommentRepliesUsingGet({
    commentId,
  }: {
    /**
     * commentId
     */
    commentId: string;
  }): CancelablePromise<Array<FeedCommentResponse>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feed-comments/replies/{commentId}',
      path: {
        commentId: commentId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getFeedComment
   * @returns FeedCommentResponse OK
   * @throws ApiError
   */
  public static getFeedCommentUsingGet({
    commentId,
  }: {
    /**
     * commentId
     */
    commentId: string;
  }): CancelablePromise<FeedCommentResponse> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feed-comments/{commentId}',
      path: {
        commentId: commentId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * updateFeedComment
   * @returns FeedCommentResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static updateFeedCommentUsingPut({
    commentId,
    updateFeedCommentRequest,
  }: {
    /**
     * commentId
     */
    commentId: string;
    /**
     * updateFeedCommentRequest
     */
    updateFeedCommentRequest: UpdateFeedCommentRequest;
  }): CancelablePromise<FeedCommentResponse | any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/feed-comments/{commentId}',
      path: {
        commentId: commentId,
      },
      body: updateFeedCommentRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteFeedComment
   * @returns any OK
   * @throws ApiError
   */
  public static deleteFeedCommentUsingDelete({
    commentId,
  }: {
    /**
     * commentId
     */
    commentId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/feed-comments/{commentId}',
      path: {
        commentId: commentId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }
}
