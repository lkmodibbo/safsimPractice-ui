import { AttendanceRestControllerService, StudentAttendance } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm, selectRefetchAttendance } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface IAttendanceBreakdown {
  student: {
    id: string;
    first_name: string;
    surname: string;
    gender: string;
    profile_pic: string;
    other_names: string;
    student_id: string;
  };
  attendance: {
    date: string | Date;
    status: any;
  }[];
}

export const useAttendanceBreakdown = ({ startDate, endDate, classLevelId, armId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<StudentAttendance[]>([]);
  const termId = useSelector(selectCurrentTerm);

  const refetch = useSelector(selectRefetchAttendance);

  const [totalAbsent, setTotalAbsent] = useState('');
  const [totalPresent, setTotalPresent] = useState('');
  const [totalLate, setTotalLate] = useState('');
  const [totalStudents, setTotalStudents] = useState('');

  const fetchSummary = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AttendanceRestControllerService.getAttendanceDateRangeBreakdownUsingGet({
          classLevelId,
          armId,
          termId,
          startDate,
          endDate,
        }),
      );
      setSummary(data?.student_attendance || []);
      setTotalAbsent(`${data?.total_absent || ''}`);
      setTotalPresent(`${data?.total_present || ''}`);
      setTotalLate(`${data?.total_late || ''}`);
      setTotalStudents(`${data?.total_students || ''}`);
      setLoading(false);
    } catch (err) {
      const error = handleError(err, undefined, false);
      setError(error?.message);
      setLoading(false);
    }
  }, [classLevelId, armId, termId, startDate, endDate]);

  useEffect(() => {
    if (classLevelId && armId && startDate && endDate) {
      fetchSummary();
    }
  }, [classLevelId, armId, startDate, endDate, refetch, fetchSummary]);

  return {
    breakdownLoading: loading,
    breakdownError: error,
    breakdown: summary,
    totalAbsent,
    totalPresent,
    totalLate,
    totalStudents,
  };
};
