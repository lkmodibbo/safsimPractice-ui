import {
  ClassMemberRestControllerService,
  MakeSubscriptionPaymentRequest,
  SubscriptionAndPaymentDetailsResponse,
  SubscriptionCheckoutResponse,
  SubscriptionDto,
  SubscriptionInvoiceItemResponse,
  SubscriptionPaymentRestControllerService,
  SubscriptionPlanDto,
  SubscriptionPlanRestControllerService,
  SubscriptionRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

import { Notify } from '@flexisaf/flexibull2';

export const useSubscriptionCurrentPlanGet = ({ termId }) => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<SubscriptionAndPaymentDetailsResponse>();

  const fetchCurrentPlan = useCallback(async (termId) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubscriptionRestControllerService.getSubscriptionUsingGet({ termId }),
      );
      setContent(response);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setContent(undefined);
      setLoading(false);
      return { success: false };
    }
  }, []);

  useEffect(() => {
    if (termId) {
      fetchCurrentPlan(termId);
    }
  }, [fetchCurrentPlan, termId]);
  return {
    loading,
    fetchCurrentPlan,
    currentSubscriptionPlan: content,
  };
};

export const useSubscriptionPlansGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<SubscriptionPlanDto[]>([]);

  const fetchSubscriptionPlans = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubscriptionPlanRestControllerService.getSubscriptionPlansUsingGet(),
      );
      setLoading(false);
      setContent(response);
    } catch (error) {
      setLoading(false);
      setContent([]);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptionPlans();
  }, [fetchSubscriptionPlans]);

  return {
    loadingPlan: loading,
    plans: content,
  };
};

export const useActiveClassMembers = ({ termId }: { termId: string | undefined }) => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<number>(0);

  const fetchActiveClassMembers = useCallback(async (termId: string) => {
    setLoading(true);

    try {
      const response = await ClassMemberRestControllerService.getClassMemberCountByTermUsingGet({
        termId,
      });
      setContent(response);
      setLoading(false);
      return { success: false, response };
    } catch (error) {
      handleError(error);
      setLoading(false);
      return { success: false };
    }
  }, []);

  useEffect(() => {
    if (termId) {
      fetchActiveClassMembers(termId);
    }
  }, [fetchActiveClassMembers, termId]);

  return {
    fetchActiveClassMembers,
    loading,
    activeStudentCount: content,
  };
};

export const useSubscriptionPlanDetailGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<any>();

  const fetchSubscriptionPlanDetail = useCallback(async (id) => {
    setLoading(true);
    try {
      // const response = await apiWrapper(() =>
      //   OldSubscriptionPlanRestControllerService.getSubscriptionPlanUsingGet({
      //     id,
      //   }),
      // );
      // setContent(response);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    loadingPlan: loading,
    planDetail: content,
    fetchSubscriptionPlanDetail,
  };
};

export const useMakeSubscriptionPost = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState();

  const createSubscription = useCallback(async (payload) => {
    setLoading(true);
    try {
      // const response = await apiWrapper(() =>
      //   OldSubscriptionRestControllerService.createSubscriptionUsingPost({
      //     oldCreateSubscriptionRequest: payload,
      //   }),
      // );
      // setContent(response);
      setLoading(false);
      return {
        success: true,
        // response: response,
      };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return {
        success: false,
        response: {},
      };
    }
  }, []);

  return {
    loadingSubscription: loading,
    planDetail: content,
    createSubscription,
  };
};

export const useUpgradeSubscriptionPlan = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<SubscriptionDto>();

  const upgradeSubscriptionPlan = useCallback(
    async (payload: { newPlan: 'PREMIUM' | 'STANDARD' | 'STARTER'; termId: string }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubscriptionRestControllerService.changeSubscriptionPlanUsingPut(payload),
        );
        setContent(response);
        setLoading(false);
        return {
          success: true,
          response: response,
        };
      } catch (error) {
        setLoading(false);
        handleError(error);
        return {
          success: false,
          response: {},
        };
      }
    },
    [],
  );

  return {
    loadingSubscription: loading,
    planDetail: content,
    upgradeSubscriptionPlan,
  };
};

export const useSubscriptionPaymentPost = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [initResponse, setInitResponse] = useState<SubscriptionCheckoutResponse>();

  const initializePayment = useCallback(
    async (payload: { termId: string; option?: 'PREMIUM' | 'STANDARD' | 'STARTER' }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubscriptionPaymentRestControllerService.getCheckoutResponseUsingGet(payload),
        );
        setInitResponse(response);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        setInitResponse(undefined);
        handleError(error);
      }
    },
    [],
  );

  const makePayment = useCallback(
    async (payload: {
      request: MakeSubscriptionPaymentRequest;
      callback?: (data: any) => void;
    }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubscriptionPaymentRestControllerService.makePaymentUsingPost({
            request: payload.request,
          }),
        );
        switch (payload?.request?.payment_method) {
          case 'PAYSTACK':
            const configObj = {
              reference: response.data?.safsims_transaction_ref,
              subaccount: response?.data?.subaccount_ref,
              amount: payload.request?.amount_paid,
            };
            if (payload?.callback) {
              payload?.callback(configObj);
            }
            break;
          case 'STRIPE':
            if (payload?.callback) {
              payload?.callback({
                clientSecret: response?.client_secret ?? '',
                transactionReference: response?.message,
              });
            }
            break;
          case 'FLUTTERWAVE':
            window.location.href = response?.data?.link;
            break;
          case 'PESAPAL':
            window.location.href = response?.redirect_url;
            break;
          default:
            break;
        }
        // window.location.push();
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [],
  );

  const upgradePayment = useCallback(async (payload) => {
    setLoading(true);
    try {
      // const response = await apiWrapper(() =>
      //   OldSubscriptionRestControllerService.upgradeSubscriptionPlanUsingPost({
      //     request: payload,
      //     xTenantId: school_id,
      //   }),
      // );
      // switch (payload?.payment_method) {
      //   case 'PAYSTACK':
      //     const configObj = {
      //       reference: response.data?.safsims_transaction_ref,
      //       subaccount: response?.data?.subaccount_ref,
      //       amount: payload?.amount,
      //     };
      //     payload?.callback(configObj);

      //     break;
      //   case 'STRIPE':
      //     payload?.callback({
      //       clientSecret: response?.client_secret ?? '',
      //       transactionReference: response?.message,
      //     });
      //     break;
      //   case 'FLUTTERWAVE':
      //     window.location.href = response?.data?.link;
      //     break;
      //   case 'PESAPAL':
      //     window.location.href = response?.redirect_url;
      //     break;
      //   default:
      //     break;
      // }
      // window.location.push()
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  const putChangePlan = useCallback(
    async (payload: { newPlan: 'PREMIUM' | 'STANDARD' | 'STARTER'; termId: string }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubscriptionRestControllerService.changeSubscriptionPlanUsingPut(payload),
        );
        setLoading(false);
        Notify('You have sucessfully changed plan.');
        return { success: true, response };
      } catch (error) {
        setLoading(false);
        handleError(error);
        return { success: false };
      }
    },
    [],
  );

  return {
    loadingPayment: loading,
    makePayment,
    upgradePayment,
    initializePayment,
    putChangePlan,
    initResponse,
  };
};

export const useSubscriptionPaymentVerifyGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<any>();

  const verifyPayment = useCallback(async (safsimsTransactionRef: string) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubscriptionPaymentRestControllerService.verifyPaymentUsingGet1({
          safsimsTransactionRef,
        }),
      );

      setLoading(false);
      setContent(response);
      return {
        success: true,
        data: {},
      };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return {
        success: false,
      };
    }
  }, []);

  return {
    loadingVerify: loading,
    paymentStatus: content,
    verifyPayment,
  };
};

export const useSusbcriptionHistoryGet = ({ sessionId }: { sessionId: string }) => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<SubscriptionInvoiceItemResponse[]>([]);

  const fetchSubscriptionHistory = useCallback(async ({ sessionId }: { sessionId: string }) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubscriptionPaymentRestControllerService.getPaymentHistoryUsingGet({ sessionId }),
      );
      setContent(response);
      setLoading(false);
    } catch (error) {
      setContent([]);
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (sessionId) {
      fetchSubscriptionHistory({ sessionId });
    }
  }, [fetchSubscriptionHistory, sessionId]);

  return {
    loading,
    fetchSubscriptionHistory,
    subscriptionHistory: content,
  };
};
