/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FeedGroupMemberRequest } from '../models/FeedGroupMemberRequest';
import type { FeedGroupMemberResponse } from '../models/FeedGroupMemberResponse';
import type { FeedGroupRequest } from '../models/FeedGroupRequest';
import type { FeedGroupResponse } from '../models/FeedGroupResponse';
import type { UpdateFeedGroupRequest } from '../models/UpdateFeedGroupRequest';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class FeedGroupControllerService {
  /**
   * getFeedGroups
   * @returns FeedGroupResponse OK
   * @throws ApiError
   */
  public static getFeedGroupsUsingGet({
    xTenantId,
    name,
    type,
    userId,
  }: {
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
    /**
     * name
     */
    name?: string;
    /**
     * type
     */
    type?: 'CLASS' | 'GENERAL' | 'PARENT' | 'STAFF';
    /**
     * user-id
     */
    userId?: string;
  }): CancelablePromise<Array<FeedGroupResponse>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feed-groups',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      query: {
        name: name,
        type: type,
        'user-id': userId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * createFeedGroup
   * @returns FeedGroupResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static createFeedGroupUsingPost({
    feedGroupRequest,
    xTenantId,
  }: {
    /**
     * feedGroupRequest
     */
    feedGroupRequest: FeedGroupRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<FeedGroupResponse | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/feed-groups',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: feedGroupRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * updateFeedGroup
   * @returns FeedGroupResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static updateFeedGroupUsingPut({
    feedGroupId,
    feedGroupRequest,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
    /**
     * feedGroupRequest
     */
    feedGroupRequest: UpdateFeedGroupRequest;
  }): CancelablePromise<FeedGroupResponse | any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/feed-groups/{feedGroupId}',
      path: {
        feedGroupId: feedGroupId,
      },
      body: feedGroupRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteFeedGroup
   * @returns any OK
   * @throws ApiError
   */
  public static deleteFeedGroupUsingDelete({
    feedGroupId,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/feed-groups/{feedGroupId}',
      path: {
        feedGroupId: feedGroupId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }

  /**
   * getFeedGroupMembers
   * @returns FeedGroupMemberResponse OK
   * @throws ApiError
   */
  public static getFeedGroupMembersUsingGet({
    feedGroupId,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
  }): CancelablePromise<FeedGroupMemberResponse> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feed-groups/{feedGroupId}/members',
      path: {
        feedGroupId: feedGroupId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * addUsersToFeedGroup
   * @returns FeedGroupMemberResponse OK
   * @returns any Created
   * @throws ApiError
   */
  public static addUsersToFeedGroupUsingPost({
    feedGroupId,
    feedGroupRequest,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
    /**
     * feedGroupRequest
     */
    feedGroupRequest: FeedGroupMemberRequest;
  }): CancelablePromise<FeedGroupMemberResponse | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/feed-groups/{feedGroupId}/members',
      path: {
        feedGroupId: feedGroupId,
      },
      body: feedGroupRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteFeedGroupMember
   * @returns any OK
   * @throws ApiError
   */
  public static deleteFeedGroupMemberUsingDelete({
    feedGroupId,
    memberId,
  }: {
    /**
     * feedGroupId
     */
    feedGroupId: string;
    /**
     * memberId
     */
    memberId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/feed-groups/{feedGroupId}/members/{memberId}',
      path: {
        feedGroupId: feedGroupId,
        memberId: memberId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }

  /**
   * getFeedGroup
   * @returns FeedGroupResponse OK
   * @throws ApiError
   */
  public static getFeedGroupUsingGet({
    id,
  }: {
    /**
     * id
     */
    id: string;
  }): CancelablePromise<FeedGroupResponse> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/feed-groups/{id}',
      path: {
        id: id,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
