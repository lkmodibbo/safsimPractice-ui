import { Notify } from '@flexisaf/flexibull2';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import {
  SchoolFeesCheckoutResponse,
  SchoolFeesPaymentsRestControllerService,
  StudentBillRestControllerService,
} from 'generated';
import useInvoiceDiscountDelete from 'pages/parents/hooks/useInvoiceDiscountDelete';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
  checkout?: SchoolFeesCheckoutResponse;
}

const useDeleteItemFromInvoice = ({ callback, checkout }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const { loading: loadingDiscount, deleteDiscount } = useInvoiceDiscountDelete();

  const { month, year, term, student_info } = checkout || {};

  const studentId = student_info?.id || '';
  const sessionId = term?.session?.id || '';
  const termId = term?.term_id || '';

  const isTermly = useIsTermlySetup();

  const deleteItemFromInvoice = async (payableItemId, onFail?: () => void) => {
    setLoading(true);
    try {
      const receipts = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.getPaymentReceiptUsingGet1({
          studentId,
          sessionId,
        }),
      );

      if (receipts) {
        const exists = !!receipts.find((item) =>
          item.student_bill_data?.student_bill?.find(
            (data) => data.payable_item?.id === payableItemId,
          ),
        );

        if (!exists) {
          await apiWrapper(() =>
            StudentBillRestControllerService.deleteInvoiceItemUsingDelete({
              studentId,
              payableItemId,
              termId,
            }),
          );
          callback?.();
          Notify('Item deleted.', { status: 'success' });
          deleteDiscount({
            studentId,
            termId,
            payableItemId,
            month: isTermly ? undefined : month,
            year: isTermly ? undefined : year,
          });
        } else {
          Notify('Payment has already been made for this item.', { status: 'error' });
          onFail?.();
        }
      }
      setLoading(false);
    } catch (error) {
      onFail?.();
      setLoading(false);
      handleError(error);
    }
  };

  return {
    deleteItemFromInvoice,
    loading: loading || loadingDiscount,
  };
};

export default useDeleteItemFromInvoice;
