import { ClassLevelSubjectTeachersResponse, SubjectRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useClassesSubjectTeacherGet = ({ termId }: { termId?: string }) => {
  const [classLevelSubjectTeachers, setClassLevelSubjectTeachers] = useState<
    ClassLevelSubjectTeachersResponse[]
  >([]);

  const featchClassLevelSubjectTeachers = useCallback(async ({ termId }: { termId: string }) => {
    try {
      const response = await apiWrapper(() =>
        SubjectRestControllerService.getClassLevelSubjectTeachersUsingGet({
          termId: termId,
        }),
      );
      setClassLevelSubjectTeachers(response);
    } catch (error) {
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (termId) {
      featchClassLevelSubjectTeachers({ termId });
    }
  }, [featchClassLevelSubjectTeachers, termId]);

  return {
    classLevelSubjectTeachers,
  };
};
