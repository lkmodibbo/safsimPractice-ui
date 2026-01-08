import { Notify } from '@flexisaf/flexibull2';
import { ImportDiscountDto, SchoolFeesDiscountRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useImportPreviousDiscount = () => {
  const [loading, setLoading] = useState(false);

  const postImportDiscount = useCallback(async (payload: ImportDiscountDto) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        SchoolFeesDiscountRestControllerService.importDiscountUsingPost({ discountDto: payload }),
      );
      setLoading(false);
      Notify('Discounts are successfully imported.', { status: 'success' });
      return { success: true };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  return {
    loading,
    postImportDiscount,
  };
};

export default useImportPreviousDiscount;
