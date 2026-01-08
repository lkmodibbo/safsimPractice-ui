import { AttendanceRestControllerService } from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectRefetchAttendance } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  termId: string;
  startDate: string;
  endDate: string;
  classLevelId?: string;
}

export const useSchoolAttendanceGet = ({ termId, startDate, endDate, classLevelId }: IProps) => {
  const [loading, setLoading] = useState(false);
  const [attendance, setAttendance] = useState<any>([]);
  const refetch = useSelector(selectRefetchAttendance);

  const fetchSchoolAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AttendanceRestControllerService.getClassLevelBulkAttendanceDateRangeBreakdownUsingGet({
          startDate: moment(startDate).format('YYYY-MM-DD'),
          endDate: moment(endDate).format('YYYY-MM-DD'),
          termId: termId,
          classLevelId,
        }),
      );

      setAttendance(data);
      setLoading(false);
    } catch (err) {
      handleError(err, undefined, false);
      setLoading(false);
    }
  }, [termId, startDate, endDate, classLevelId]);

  useEffect(() => {
    if (termId && startDate && endDate) {
      fetchSchoolAttendance();
    }
  }, [termId, startDate, endDate, classLevelId, refetch, fetchSchoolAttendance]);

  return {
    loading,
    attendance,
  };
};
