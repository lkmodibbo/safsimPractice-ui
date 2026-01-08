import { Notify } from '@flexisaf/flexibull2';
import { TermAttendanceRestControllerService } from 'generated';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback: () => void;
}

const useDeleteTermAttendance = ({ callback }: IProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const termId = useSelector(selectCurrentTerm);

  const deleteTermAttendance = async ({
    armId,
    classLevelId,
  }: {
    armId?: string;
    classLevelId?: string;
  }) => {
    setIsLoading(true);

    try {
      await apiWrapper(() =>
        TermAttendanceRestControllerService.deleteClassTermAttendanceUsingDelete({
          armId,
          classLevelId,
          termId,
        }),
      );
      setIsLoading(false);
      Notify('Records Deleted successfully.', { status: 'success' });
      callback();
    } catch (error) {
      setIsLoading(false);
      handleError(error);
    }
  };

  return { deleteTermAttendance, isLoading };
};

export default useDeleteTermAttendance;
