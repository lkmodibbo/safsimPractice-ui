import { Notify } from '@flexisaf/flexibull2';
import { TermCommentDto, TermCommentRequest, TermCommentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { getStudentCommentsSuccess } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useTermComment = ({
  student,
  classInfo,
  traitGroup,
}: {
  student?: any;
  classInfo?: any;
  traitGroup?: any;
}) => {
  const dispatch = useDispatch();

  const [comments, setComments] = useState<TermCommentDto[]>();

  const refetchComment = useCallback(
    async ({ traitGroupId }: { traitGroupId?: string }) => {
      try {
        const studentId = (student?.student?.id ?? student?.id) as string;
        const termId = (classInfo?.term?.term_id ?? classInfo) as string;
        const response = await apiWrapper(() =>
          TermCommentRestControllerService.getStudentEotCommentsUsingGet({
            studentId,
            termId,
            traitGroupId,
          }),
        );
        setComments(response);
        dispatch(getStudentCommentsSuccess(response));
      } catch (error) {
        handleError(error);
      }
    },
    [classInfo, dispatch, student],
  );

  const saveTermComment = useCallback(
    async ({ payload }: { payload: TermCommentRequest }) => {
      if (payload?.comments && payload?.comments?.length < 1) return;
      try {
        const traitGroupId = payload?.trait_group_id as string;

        const response = await apiWrapper(() =>
          TermCommentRestControllerService.createOrUpdateTermCommentUsingPost({
            request: payload,
          }),
        );
        Notify(`Successfully updated comments.`);
        refetchComment({ traitGroupId });
        return { success: true, response };
      } catch (error) {
        handleError(error);
      }
    },
    [refetchComment],
  );

  const deleteTermComment = useCallback(
    async ({
      termCommentId,
      traitGroupId,
      commentor,
    }: {
      termCommentId: string;
      traitGroupId?: string;
      commentor?: string;
    }) => {
      try {
        const response = await apiWrapper(() =>
          TermCommentRestControllerService.deleteTermCommentUsingDelete({
            termCommentId: termCommentId,
          }),
        );
        Notify(`Successfully deleted ${commentor ? commentor : ''} comments.`);
        refetchComment({ traitGroupId });
        return { success: true, response };
      } catch (error) {
        handleError(error);
      }
    },
    [refetchComment],
  );

  useEffect(() => {
    if (student && classInfo && traitGroup) {
      refetchComment({ traitGroupId: traitGroup });
    }
  }, [refetchComment, student, classInfo, traitGroup]);

  return {
    deleteTermComment,
    saveTermComment,
    comments,
  };
};

export default useTermComment;
