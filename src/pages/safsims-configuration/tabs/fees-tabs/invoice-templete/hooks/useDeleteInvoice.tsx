import { Notify } from '@flexisaf/flexibull2';
import { InvoiceTemplateRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteInvoice = () => {
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);

  const deleteInvoice = async (payload, callback) => {
    const { class_level_id, term_id, month, year } = payload;

    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        InvoiceTemplateRestControllerService.deleteUsingDelete3({
          classLevelId: class_level_id,
          termId: term_id,
          month,
          year,
        }),
      );
      setButtonLoading(false);
      Notify('Invoice deleted successfully.', { position: 'top-right' });
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  return {
    isDeletingInvoice: buttonLoading,
    deleteInvoice,
  };
};

export default useDeleteInvoice;
