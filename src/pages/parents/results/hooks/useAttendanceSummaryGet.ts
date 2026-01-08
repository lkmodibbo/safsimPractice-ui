import { AttendanceRestControllerService, StudentAttendanceSummaryResponse } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type IProps = {
  studentId: string;
  termId: string;
};

const useAttendanceSummaryGet = () => {
  const [loadingAttendanceSummary, setLoading] = useState<boolean>(false);
  const [attendanceSummary, setAttendanceSummary] = useState<
    StudentAttendanceSummaryResponse | undefined
  >(undefined);
  const fetchAttendanceSummary = useCallback(async ({ studentId, termId }: IProps) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        AttendanceRestControllerService.getStudentAttendanceSummaryUsingGet({
          studentId,
          termId,
        }),
      );

      setAttendanceSummary(response);

      return { success: true, response };
    } catch (error) {
      handleError(error);

      return { success: true, response: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loadingAttendanceSummary,
    attendanceSummary,
    fetchAttendanceSummary,
  };
};

export default useAttendanceSummaryGet;
