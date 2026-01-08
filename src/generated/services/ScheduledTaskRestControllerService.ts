/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class ScheduledTaskRestControllerService {
  /**
   * sendActivationStageOneReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendActivationStageOneRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/activation-one',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendActivationStageTwoReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendActivationStageTwoRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/activation-two',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendAttendanceAnalytics
   * @returns any OK
   * @throws ApiError
   */
  public static sendAttendanceAnalyticsUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/attendance-analytics',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendAttendanceReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendAttendanceRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/attendance-reminders',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendScheduledClientMessages
   * @returns any OK
   * @throws ApiError
   */
  public static sendScheduledClientMessagesUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/client-messages',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * createSchoolFeedGroups
   * @returns any OK
   * @throws ApiError
   */
  public static createSchoolFeedGroupsUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/feed-groups',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * importGeolocationData
   * @returns any OK
   * @throws ApiError
   */
  public static importGeolocationDataUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/import-geolocation-data',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendOfflinePaymentReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendOfflinePaymentRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/offline-payment',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendOnboardingReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendOnboardingRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/onboarding-reminders',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendParentSignupReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendParentSignupRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/parent-signup',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * postAutomatedFeeds
   * @returns any OK
   * @throws ApiError
   */
  public static postAutomatedFeedsUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/post-feeds',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendPendingProfileEditReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendPendingProfileEditRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/profile-edit',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendSubscriptionGraceReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendSubscriptionGraceRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/subscription-grace-reminders',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendSubscriptionTrialReminders
   * @returns any OK
   * @throws ApiError
   */
  public static sendSubscriptionTrialRemindersUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/subscription-trial-reminders',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * updateInvoiceSummary
   * @returns any OK
   * @throws ApiError
   */
  public static updateInvoiceSummaryUsingGet(): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/scheduled-tasks/update-invoice',
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
