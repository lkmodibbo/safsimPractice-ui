import { Notify } from '@flexisaf/flexibull2';
import {
  CreateSchoolFeesDiscountRequest,
  SchoolFeesDiscountRestControllerService,
} from 'generated';
import { useCallback } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useDiscount = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const applyDiscount = useCallback(
    async (payload: CreateSchoolFeesDiscountRequest, callback?: () => void) => {
      startLoading();
      try {
        await apiWrapper(() =>
          SchoolFeesDiscountRestControllerService.createSchoolFeesDiscountUsingPost({
            createSchoolFeesDiscountRequest: payload,
          }),
        );
        stopLoading();
        Notify('Discount applied successfully', { status: 'success' });
        callback?.();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [startLoading, stopLoading],
  );

  return {
    loading,
    applyDiscount,
  };
};

export default useDiscount;
