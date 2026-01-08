import { SchoolFeesDiscountRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  payableItemId: string;
  studentId: string;
  termId?: string;
  month?: MonthType;
  year?: number;
}

const useInvoiceDiscountDelete = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const deleteDiscount = async (props: IProps) => {
    startLoading();
    try {
      const { payableItemId, studentId, termId, month, year } = props;
      await apiWrapper(() =>
        SchoolFeesDiscountRestControllerService.deleteSchoolFeesDiscountUsingDelete({
          payableItemId,
          studentId,
          termId,
          month,
          year,
        }),
      );
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error, undefined, false);
    }
  };

  return {
    loading,
    deleteDiscount,
  };
};

export default useInvoiceDiscountDelete;
