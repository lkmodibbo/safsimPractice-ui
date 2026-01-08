import { StudentLiteDto, StudentRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useStudentsGetNoPagination = () => {
  const [students, setStudents] = useState<StudentLiteDto[]>([]);
  const { loading, startLoading, stopLoading } = useLoading();

  const fetchStudents = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() => StudentRestControllerService.getAllStudentsUsingGet({}));
      setStudents(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    students,
    loadingStudents: loading,
  };
};

export default useStudentsGetNoPagination;
