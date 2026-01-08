import { StudentLiteDto, StudentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useStudentByClasslevelGet = ({
  classLevelId,
  termId,
}: {
  classLevelId: string;
  termId: string;
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [student, setStudent] = useState<StudentLiteDto[]>([]);

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        StudentRestControllerService.getAllStudentsInClassLevelUsingGet({
          classLevelId: classLevelId,
          termId: termId,
        }),
      );
      setStudent(response);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, response: [] };
    }
  }, [classLevelId, termId]);

  useEffect(() => {
    if (classLevelId && termId) {
      fetchStudent();
    }
  }, [fetchStudent, classLevelId, termId]);

  return {
    studentList: student,
    loadingStudent: loading,
  };
};

export default useStudentByClasslevelGet;
