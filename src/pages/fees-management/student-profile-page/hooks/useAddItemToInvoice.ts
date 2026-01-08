import { Notify } from '@flexisaf/flexibull2';
import { CreateStudentInvoiceItemRequest, StudentBillRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
}

const useAddItemToInvoice = ({ callback }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);

  const addItemToInvoice = async (studentId: string, item: CreateStudentInvoiceItemRequest) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentBillRestControllerService.createInvoiceItemUsingPost({
          studentId,
          request: item,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Item added successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    addItemToInvoice,
    loading,
  };
};

export default useAddItemToInvoice;
