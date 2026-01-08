import { StudentDto, StudentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useStudentInfoByTermGet = ({
  termId,
  studentId,
  month,
  year,
}: {
  studentId: string;
  termId?: string;
  month?: MonthType;
  year?: number;
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [student, setStudent] = useState<StudentDto>({});

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        StudentRestControllerService.getStudentByTermUsingGet({
          termId: termId,
          id: studentId,
          month: month,
          year: year,
        }),
      );
      setStudent(response);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      if (!(error?.status === 409 && error?.body?.message === 'Term not found.')) {
        handleError(error);
      }
      setLoading(false);
      return { success: false, response: [] };
    }
  }, [month, studentId, termId, year]);

  useEffect(() => {
    if (studentId && (termId || (year && month))) {
      fetchStudent();
    }
  }, [fetchStudent, studentId, termId, month, year]);

  return {
    studentInfo: student,
    loadingStudent: loading,
  };
};

export default useStudentInfoByTermGet;
