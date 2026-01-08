import { Notify } from '@flexisaf/flexibull2';
import { InvoiceTemplateRequest, InvoiceTemplateRestControllerService } from 'generated';
import { useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateInvoice = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const createInvoice = async (payload: InvoiceTemplateRequest, callback?: () => void) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        InvoiceTemplateRestControllerService.createTemplateUsingPost({
          request: payload,
          xTenantId: school_id,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Invoice created successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    createInvoice,
    loading,
  };
};

export default useCreateInvoice;
