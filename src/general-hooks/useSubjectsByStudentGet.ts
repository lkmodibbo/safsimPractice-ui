import { SubjectDtoRes, SubjectRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type IProps = {
  armId: string;
  classLevelId: string;
  studentId: string;
  termId: string;
};

const useSubjectsByStudentGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [subjects, setSubjects] = useState<SubjectDtoRes[]>([]);

  const fetchSubjectsByStudent = useCallback(async (payload: IProps) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SubjectRestControllerService.getStudentClassSubjectsUsingGet(payload),
      );
      setSubjects(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    loadingSubjects: loading,
    fetchSubjectsByStudent,
    subjects,
  };
};

export default useSubjectsByStudentGet;
