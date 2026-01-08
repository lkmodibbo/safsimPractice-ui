import { Notify } from '@flexisaf/flexibull2';
import {
  SubCollaboratorStudentSkillCommentRequest,
  SubCollaboratorStudentSkillCommentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useCollaboratorComments = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<any>({});

  const getCollaboratorComments = useCallback(
    async (payload: { subCollaboratorId: string; termId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          SubCollaboratorStudentSkillCommentRestControllerService?.getSubCollaboratorStudentSkillCommentsUsingGet(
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

  const postCollaboratorComments = useCallback(
    async (payload: SubCollaboratorStudentSkillCommentRequest) => {
      setLoadingSave(true);
      try {
        // #TODO : await API call to save new collaborator
        const response = await apiWrapper(() =>
          SubCollaboratorStudentSkillCommentRestControllerService.updateSubCollaboratorStudentSkillCommentUsingPut(
            {
              request: payload,
            },
          ),
        );
        Notify(`Successfully save the student assessment`, {
          status: 'success',
          position: 'top-right',
        });
        setLoadingSave(false);
        return { success: true };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false };
      }
    },
    [],
  );

  return {
    loadingFetch,
    getCollaboratorComments,
    collaboratorComments: content,
    loadingSave,
    postCollaboratorComments,
  };
};
