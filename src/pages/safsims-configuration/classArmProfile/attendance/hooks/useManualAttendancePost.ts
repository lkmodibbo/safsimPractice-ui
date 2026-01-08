import { Notify } from '@flexisaf/flexibull2';
import useTagManager from 'general-hooks/useTagManager';
import { TermAttendanceRequest, TermAttendanceRestControllerService } from 'generated';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback: () => void;
}

const useManualAttendancePost = ({ callback }: IProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const termId = useSelector(selectCurrentTerm);

  const { submitPushEvent } = useTagManager();

  const postManualAttendance = async (request: TermAttendanceRequest) => {
    setIsLoading(true);

    try {
      await apiWrapper(() =>
        TermAttendanceRestControllerService.createAttendanceRecordsUsingPost1({
          request,
        }),
      );
      setIsLoading(false);
      Notify('Records saved successfully.', { status: 'success' });
      callback();
      submitPushEvent('manualAttendanceTakingTeacher', 'Teacher');
    } catch (error) {
      setIsLoading(false);
      handleError(error);
    }
  };

  return { postManualAttendance, isLoading };
};

export default useManualAttendancePost;
