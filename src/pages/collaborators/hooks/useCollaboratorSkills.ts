import { Notify } from '@flexisaf/flexibull2';
import {
  GroupedSubCollaboratorStudentSkillAssessmentResponse,
  SubCollaboratorStudentSkillAssessmentRequest,
  SubCollaboratorStudentSkillAssessmentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useCollaboratorSkills = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<GroupedSubCollaboratorStudentSkillAssessmentResponse>({});

  const getCollaboratorSkills = useCallback(
    async (payload: {
      skillGroupId: string;
      studentId: string;
      subCollaboratorId: string;
      termId: string;
    }) => {
      setLoadingFetch(true);
      try {
        // #TODO : await API call to fetch list of collaborator
        const response = await apiWrapper(() =>
          SubCollaboratorStudentSkillAssessmentRestControllerService.getStudentSkillAssessmentsUsingGet1(
            payload,
          ),
        );
        setContent(response);
        setLoadingFetch(false);
        return { success: true, response };
      } catch (error) {
        setContent({});
        setLoadingFetch(false);
        handleError(error);
        return { success: false, response: {} };
      }
    },
    [],
  );

  const postCollaboratorSkills = useCallback(
    async (payload: SubCollaboratorStudentSkillAssessmentRequest) => {
      setLoadingSave(true);
      try {
        // #TODO : await API call to save new collaborator
        await apiWrapper(() =>
          SubCollaboratorStudentSkillAssessmentRestControllerService.updateStudentSkillAssessmentsUsingPost(
            {
              request: payload,
            },
          ),
        );
        // setContent([response, ...content]);
        Notify(`Successfully save the student assessment`, {
          status: 'success',
          position: 'top-right',
        });
        setLoadingSave(false);
        return { success: true };
      } catch (error) {
        setContent({});
        setLoadingSave(false);
        handleError(error);
        return { success: false };
      }
    },
    [],
  );

  return {
    loadingFetch,
    getCollaboratorSkills,
    collaboratorAssessment: content,
    loadingSave,
    postCollaboratorSkills,
  };
};
