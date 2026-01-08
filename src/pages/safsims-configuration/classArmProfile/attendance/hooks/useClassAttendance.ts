import { Notify } from '@flexisaf/flexibull2';
import useTagManager from 'general-hooks/useTagManager';
import { AttendanceRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setRefetchAttendance } from 'redux/configuration/actions';
import { selectCurrentTerm, selectRefetchAttendance } from 'redux/configuration/selector';
import { handleFeedBackAction } from 'redux/parent/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';
import { IClassMember } from '../../interface';

export interface IAttendance {
  afternoon_status: string;
  class_member: IClassMember;
  date_recorded: Date | null;
  late: boolean;
  morning_status: string;
  pk: {
    arm_id: string;
    class_level_id: string;
    date_recorded: Date | null;
    student_id: string | null;
    term_id: string | null;
  };
}

interface IProps {
  classLevelId: string;
  armId: string;
  dateRecorded: string;
}

export const useClassAttendance = ({ classLevelId, armId, dateRecorded }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [postLoading, setPostLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [attendance, setAttendance] = useState<any[]>([]);
  const termId: string = useSelector(selectCurrentTerm);

  const { submitPushEvent } = useTagManager();

  const dispatch = useDispatch();
  const refetch = useSelector(selectRefetchAttendance);

  const fetchAttendance = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AttendanceRestControllerService.getClassAttendanceRecordsUsingGet({
          classLevelId,
          armId,
          termId,
          dateRecorded,
        }),
      );

      setAttendance(data);
      setLoading(false);
      dispatch(setRefetchAttendance((prev) => prev + 1));
    } catch (err) {
      setAttendance([]);
      setLoading(false);
      handleError(err);
    }
  }, [classLevelId, armId, termId, dateRecorded, dispatch]);

  const postAttendance = async (data) => {
    const payload = {
      term_id: termId,
      class_level_id: classLevelId,
      arm_id: armId,
      date_recorded: dateRecorded,
      student_attendance_requests: data?.map((x) => ({
        student_id: x.student_id,
        morning_status: x.morning_status,
        afternoon_status: x.afternoon_status,
        late: x.late,
        absence_reason:
          x.morning_status === 'ABSENT' || x.afternoon_status === 'ABSENT' ? x.absence_reason : '',
      })),
    };
    setError('');
    setPostLoading(true);
    try {
      await apiWrapper(() =>
        AttendanceRestControllerService.createAttendanceRecordsUsingPost({
          request: payload,
        }),
      );
      setPostLoading(false);
      Notify('Attendance recorded successfully.', { status: 'success', position: 'top-right' });
      fetchAttendance();
      dispatch(handleFeedBackAction(true));

      submitPushEvent('attendanceTakingTeacher', 'Teacher');
    } catch (err) {
      setPostLoading(false);
      handleError(err);
    }
  };

  useEffect(() => {
    if (classLevelId && armId && dateRecorded) {
      fetchAttendance();
    }
  }, [classLevelId, armId, dateRecorded, fetchAttendance]);

  return {
    isLoadingAttendance: loading,
    attendanceError: error,
    attendance,
    postAttendance,
    postLoading,
  };
};
