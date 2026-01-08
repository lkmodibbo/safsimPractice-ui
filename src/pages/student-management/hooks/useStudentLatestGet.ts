import { StudentProjection, StudentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useStudentLatestGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [latestStudent, setLatestStudent] = useState<StudentProjection>();

  const fetchLatestStudent = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() => StudentRestControllerService.getLatestStudentUsingGet());
      setLatestStudent(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchLatestStudent();
  }, [fetchLatestStudent]);

  return {
    latestStudent,
    loading,
  };
};

export default useStudentLatestGet;
