import { Notify } from '@flexisaf/flexibull2';
import { SubjectCommentRestControllerService, UpdateSubjectCommentRequest } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useSubjectComment = () => {
  const [loadingSave, setLoadingSave] = useState<boolean>(false);
  const postSubjectComment = async (payload: UpdateSubjectCommentRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        SubjectCommentRestControllerService.updateSubjectCommentsUsingPut({ request: payload }),
      );
      setLoadingSave(false);
      Notify(`Successfully updated comments.`);
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: true, response: {} };
    }
  };

  return {
    loadingSave,
    postSubjectComment,
  };
};

export default useSubjectComment;
