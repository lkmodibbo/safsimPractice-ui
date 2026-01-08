import { TermAttendanceDto, TermAttendanceRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  classLevelId: string;
  armId: string;
}

const useManualTermAttendance = ({ classLevelId, armId }: IProps) => {
  const [termAttendance, setTermAttendance] = useState<TermAttendanceDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetch, setFetch] = useState<number>(0);

  const refetchManualTermAttendance = () => setFetch(fetch + 1);

  const termId = useSelector(selectCurrentTerm);

  const getTermAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        TermAttendanceRestControllerService.getStudentAttendanceRecordsUsingGet({
          termId,
          classLevelId,
          armId,
        }),
      );
      setTermAttendance(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [termId, armId, classLevelId]);

  useEffect(() => {
    getTermAttendance();
  }, [getTermAttendance, fetch]);

  return { getTermAttendance, loading, termAttendance, refetchManualTermAttendance };
};

export default useManualTermAttendance;
