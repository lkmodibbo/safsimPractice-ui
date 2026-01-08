import { Notify } from '@flexisaf/flexibull2';
import { StudentSpecialBillRequest, StudentSpecialBillRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAddSpecialBill = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const addSpecialBill = async (payload: StudentSpecialBillRequest[], callback?: () => void) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentSpecialBillRestControllerService.saveStudentBillUsingPost({
          studentSpecialBillRequests: payload,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Item(s) added successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    addSpecialBill,
    loading,
  };
};

export default useAddSpecialBill;
