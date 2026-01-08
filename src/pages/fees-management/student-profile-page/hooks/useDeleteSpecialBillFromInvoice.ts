import { Notify } from '@flexisaf/flexibull2';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { StudentSpecialBillRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchStudentIncoiceSummaryStart, fetchStudentInvoicesStart } from 'redux/invoice/actions';
import { handleError } from 'utils/utils';

const useDeleteSpecialBillFromInvoice = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const isTermly = useIsTermlySetup();
  const dispatch = useDispatch();

  const deleteSpecialBillFromInvoice = useCallback(
    async (payload: {
      item_id: string;
      student_id: string;
      term_id: string;
      session_id: string;
    }) => {
      setLoading(true);
      try {
        const response = await StudentSpecialBillRestControllerService.deleteByIdUsingDelete1({
          payableItemId: payload?.item_id,
          studentId: payload?.student_id,
          termId: payload?.term_id,
        });
        setLoading(false);
        Notify('Special bill is successfully removed.');
        dispatch(fetchStudentIncoiceSummaryStart(payload?.student_id));
        dispatch(
          fetchStudentInvoicesStart({
            'student-id': payload?.student_id,
            'session-id': payload?.session_id,
            'term-id': payload?.term_id,
          }),
        );
        return { success: true, response };
      } catch (error) {
        setLoading(false);
        handleError(error);
        return { success: false };
      }
    },
    [dispatch],
  );

  return {
    deleteSpecialBillFromInvoice,
    loadingDelete: loading,
  };
};

export default useDeleteSpecialBillFromInvoice;
