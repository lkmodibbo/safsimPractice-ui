/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DeepLinkNotificationRequest } from '../models/DeepLinkNotificationRequest';
import type { DeviceTokenRequest } from '../models/DeviceTokenRequest';
import type { EmailNotificationRequest } from '../models/EmailNotificationRequest';
import type { PushNotificationRequest } from '../models/PushNotificationRequest';
import type { SmsRequest } from '../models/SmsRequest';
import type { TopicNotificationRequest } from '../models/TopicNotificationRequest';
import type { TopicSubscriptionRequest } from '../models/TopicSubscriptionRequest';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class NotificationRestControllerService {
  /**
   * sendEmail
   * @returns any OK
   * @throws ApiError
   */
  public static sendEmailUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: EmailNotificationRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/email',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendPushNotification
   * @returns any OK
   * @throws ApiError
   */
  public static sendPushNotificationUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: PushNotificationRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendDataMessage
   * @returns any OK
   * @throws ApiError
   */
  public static sendDataMessageUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: PushNotificationRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/data',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendDeepLinkDataMessage
   * @returns any OK
   * @throws ApiError
   */
  public static sendDeepLinkDataMessageUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: DeepLinkNotificationRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/data/deep-link',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendTopicDataMessage
   * @returns any OK
   * @throws ApiError
   */
  public static sendTopicDataMessageUsingPost({
    request,
    topic,
    xTenantId,
  }: {
    /**
     * request
     */
    request: TopicNotificationRequest;
    /**
     * topic
     */
    topic: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/data/topics/{topic}',
      path: {
        topic: topic,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendDeepLinkDataMessageByTopic
   * @returns any OK
   * @throws ApiError
   */
  public static sendDeepLinkDataMessageByTopicUsingPost({
    request,
    topic,
    xTenantId,
  }: {
    /**
     * request
     */
    request: DeepLinkNotificationRequest;
    /**
     * topic
     */
    topic: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/data/topics/{topic}/deep-link',
      path: {
        topic: topic,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendDeepLinkNotificationMessage
   * @returns any OK
   * @throws ApiError
   */
  public static sendDeepLinkNotificationMessageUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: DeepLinkNotificationRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/deep-link',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendInstantPushNotification
   * @returns any OK
   * @throws ApiError
   */
  public static sendInstantPushNotificationUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: PushNotificationRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/instant',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendTopicNotificationMessage
   * @returns any OK
   * @throws ApiError
   */
  public static sendTopicNotificationMessageUsingPost({
    request,
    topic,
    xTenantId,
  }: {
    /**
     * request
     */
    request: TopicNotificationRequest;
    /**
     * topic
     */
    topic: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/topics/{topic}',
      path: {
        topic: topic,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendDeepLinkNotificationMessageByTopic
   * @returns any OK
   * @throws ApiError
   */
  public static sendDeepLinkNotificationMessageByTopicUsingPost({
    request,
    topic,
    xTenantId,
  }: {
    /**
     * request
     */
    request: DeepLinkNotificationRequest;
    /**
     * topic
     */
    topic: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/topics/{topic}/deep-link',
      path: {
        topic: topic,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * subscribeToTopic
   * @returns any OK
   * @throws ApiError
   */
  public static subscribeToTopicUsingPost({
    request,
    topic,
    xTenantId,
  }: {
    /**
     * request
     */
    request: TopicSubscriptionRequest;
    /**
     * topic
     */
    topic: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/push/topics/{topic}/subscriptions',
      path: {
        topic: topic,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * unsubscribeFromTopic
   * @returns any OK
   * @throws ApiError
   */
  public static unsubscribeFromTopicUsingPut({
    request,
    topic,
    xTenantId,
  }: {
    /**
     * request
     */
    request: TopicSubscriptionRequest;
    /**
     * topic
     */
    topic: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/notification/push/topics/{topic}/subscriptions',
      path: {
        topic: topic,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * registerDeviceToken
   * @returns any OK
   * @throws ApiError
   */
  public static registerDeviceTokenUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: DeviceTokenRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/register-device-token',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendSms
   * @returns any OK
   * @throws ApiError
   */
  public static sendSmsUsingPost({
    smsRequest,
    xTenantId,
  }: {
    /**
     * smsRequest
     */
    smsRequest: SmsRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/notification/sms',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: smsRequest,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
