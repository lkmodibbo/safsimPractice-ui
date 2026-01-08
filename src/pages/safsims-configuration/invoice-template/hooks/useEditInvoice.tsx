import { Notify } from '@flexisaf/flexibull2';
import { InvoiceTemplateRestControllerService, UpdateInvoiceTemplateRequest } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useEditInvoice = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const editInvoice = async (payload: UpdateInvoiceTemplateRequest, callback?: () => void) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        InvoiceTemplateRestControllerService.updateTemplateUsingPut({
          invoiceTemplateRequest: payload,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Invoice updated successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    editInvoice,
    loading,
  };
};

export default useEditInvoice;
