import { Notify } from '@flexisaf/flexibull2';
import {
  StudentSubjectAttendanceResponse,
  SubjectAttendanceRestControllerService,
} from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type attendancePropsI = {
  attendance_status: 'ABSENT' | 'PRESENT' | 'LATE' | undefined;
  comment: string | undefined;
  student_id: string | undefined;
};

export const useSubjectAttendance = ({
  subjectData,
  classMembers,
}: {
  subjectData?: any;
  classMembers?: any;
}) => {
  const [loading, setLoading] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState<Date>(new Date());
  const [subjectAttendance, setSubjectAttendance] = useState<attendancePropsI[]>([]);

  const postSubjectAttendance = async (payload) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubjectAttendanceRestControllerService.createSubjectAttendanceUsingPost({
          request: payload,
        }),
      );
      Notify(`Attendance successfully saved.`, {
        status: 'success',
        position: 'top-right',
      });
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  };

  const fetchSubjectAttendance = useCallback(() => {
    const payload = {
      armId: subjectData?.armId,
      classLevelId: subjectData?.classLevelId,
      lessonDate: moment(attendanceDate).format('YYYY-MM-DD'),
      subjectId: subjectData?.subjectId,
      termId: subjectData?.termId,
    };
    setLoading(true);
    try {
      apiWrapper(() =>
        SubjectAttendanceRestControllerService.getClassSubjectAttendanceUsingGet(payload),
      ).then((response) => {
        const isEmpty = Array.isArray(response) && response.length === 0;
        const attendance: attendancePropsI[] = !isEmpty
          ? response.map((item) => ({
              attendance_status: item?.attendance_status,
              comment: item?.comment,
              student_id: item?.class_member?.student_dto?.id,
            })) || []
          : classMembers
          ? classMembers.map((item) => ({
              attendance_status: 'PRESENT',
              comment: '',
              student_id: item?.student_dto?.id,
            }))
          : [];
        setSubjectAttendance(attendance);
        setLoading(false);
      });
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, [
    attendanceDate,
    classMembers,
    subjectData?.armId,
    subjectData?.classLevelId,
    subjectData?.subjectId,
    subjectData?.termId,
  ]);

  useEffect(() => {
    const hasAllParams =
      subjectData?.armId &&
      subjectData?.classLevelId &&
      subjectData?.subjectId &&
      subjectData?.termId &&
      attendanceDate;

    if (hasAllParams) {
      fetchSubjectAttendance();
    }
  }, [fetchSubjectAttendance, subjectData, attendanceDate]);

  return {
    loadingAttendance: loading,
    attendanceList: subjectAttendance,
    setAttendanceList: setSubjectAttendance,
    setAttendanceDate,
    postSubjectAttendance,
    fetchSubjectAttendance,
  };
};

export const useParentSubjectAttendance = () => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<StudentSubjectAttendanceResponse[]>([]);

  const fetchParentSubjectAttendance = useCallback(async (payload) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubjectAttendanceRestControllerService.getStudentSubjectAttendanceByDateRangeUsingGet(
          payload,
        ),
      );
      setContent(response);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingFetch: loading,
    fetchParentSubjectAttendance,
    subjectAttendanceContent: content,
  };
};
