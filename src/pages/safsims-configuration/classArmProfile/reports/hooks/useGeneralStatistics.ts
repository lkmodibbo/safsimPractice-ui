import { AttendanceRestControllerService } from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm, selectRefetchAttendance } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface IGeneralStatistics {
  date: Date;
  title: string;
  status: string;
}

export const useGeneralStatistics = ({ startDate, endDate, classLevelId, armId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statistics, setStatistics] = useState<any>([]);
  const termId = useSelector(selectCurrentTerm);
  const refetch = useSelector(selectRefetchAttendance);

  const fetchStatistics = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AttendanceRestControllerService.getAttendanceDateRangeStatsUsingGet({
          classLevelId,
          armId,
          termId,
          startDate,
          endDate,
        }),
      );

      const events = data?.stats
        ?.map((x) => {
          return [
            {
              title: `Present ${x?.present}`,
              status: `Present`,
              date: moment(x?.date).toDate(),
            },
            {
              title: `Absent ${x?.absent}`,
              status: `Absent`,
              date: moment(x?.date).toDate(),
            },
            {
              title: `Late ${x?.late}`,
              status: `Late`,
              date: moment(x?.date).toDate(),
            },
          ];
        })
        .flat();

      setStatistics(events);
      setLoading(false);
    } catch (err) {
      const error = handleError(err, undefined, false);
      setError(error?.message);
      setLoading(false);
    }
  }, [classLevelId, armId, termId, startDate, endDate]);

  useEffect(() => {
    if (classLevelId && armId && startDate && endDate) {
      fetchStatistics();
    }
  }, [classLevelId, armId, startDate, endDate, refetch, fetchStatistics]);

  return {
    statLoading: loading,
    statError: error,
    generalStatistics: statistics,
  };
};
