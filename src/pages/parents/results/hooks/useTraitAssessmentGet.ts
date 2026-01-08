import { StudentTraitAssessmentDto, StudentTraitAssessmentRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type IProps = {
  studentId: string;
  termId: string;
  includeUnapproved?: boolean;
  traitGroupId?: string;
  traitId?: string;
};

const useTraitAssessmentGet = () => {
  const [loadingTraitAssessment, setLoading] = useState<boolean>(false);
  const [traitAssessment, setTraitAssessment] = useState<StudentTraitAssessmentDto[]>([]);

  const fetchParentChildTraitAssessment = useCallback(
    async ({ studentId, termId, includeUnapproved = false, traitGroupId, traitId }: IProps) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          StudentTraitAssessmentRestControllerService.getStudentTraitAssessmentsUsingGet({
            studentId,
            termId,
            includeUnapproved,
            traitGroupId,
            traitId,
          }),
        );

        setTraitAssessment(response);

        return { success: true, response };
      } catch (error) {
        handleError(error);

        return { success: true, response: [] };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loadingTraitAssessment,
    traitAssessment,
    fetchParentChildTraitAssessment,
  };
};

export default useTraitAssessmentGet;
