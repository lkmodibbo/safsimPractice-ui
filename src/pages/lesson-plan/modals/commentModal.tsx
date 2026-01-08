import { Box, Button, SideSheet, Text } from '@flexisaf/flexibull2';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import {
  CreateLessonPlanCommentRequest,
  LessonPlanCommentDtoRes,
  LessonPlanDtoRes,
} from 'generated';

import { Theme } from 'config/theme';
import moment from 'moment';
import { Img } from 'pages/staff-management/styles';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';
import { useLessonPlanCommentPut, useLessonPlanPut } from '../hooks/useLessonPlan.service';

const CommentBox = styled.div`
  background-color: #ececec;
  max-width: 70%;
  width: fit-content;
  border: 1px solid #c8cbd9;
  border-radius: 5px;
  padding: 12px;
`;

type Props = {
  open: boolean;
  close(): void;
  onCommentSaved?: () => void;
  comments: LessonPlanCommentDtoRes[];
  lessongPlan: LessonPlanDtoRes | undefined;
};

const CommentModal = ({ open, close, onCommentSaved, lessongPlan, comments }: Props) => {
  const [comment, setComment] = useState('');
  const { id: lessongPlanId } = lessongPlan ? lessongPlan : { id: null };

  const currentUser = useSelector(selectCurrentUser);
  const { loading, saveComment } = useLessonPlanCommentPut();
  const { editLessonPlan, loadingEdit } = useLessonPlanPut();

  const [list, setList] = useState<any[]>([...comments]);

  useEffect(() => {
    if (open) {
      setList([...comments]);
    }
  }, [comments, open]);

  const handleSaveAndSubmitLessonPlant = async ({
    payload,
    updateLessonPlanPayload,
  }: {
    payload: any;
    updateLessonPlanPayload: any;
  }) => {
    const { success: eidtSuccess } = await editLessonPlan(updateLessonPlanPayload);
    const { success, response } = await saveComment(payload);
    if (success && eidtSuccess) {
      setList((prev) => [
        {
          commenter: currentUser,
          comment: comment,
          date_created: moment(),
        },
        ...prev,
      ]);
      setComment('');
      onCommentSaved?.();
    }
  };

  const handleSaveComment = async ({ payload }: { payload: any }) => {
    const { success, response } = await saveComment(payload);
    if (success) {
      setList((prev) => [
        {
          commenter: currentUser,
          comment: comment,
          date_created: moment(),
        },
        ...prev,
      ]);
      setComment('');
      onCommentSaved?.();
    }
  };

  const onSubmit = async () => {
    if (comment?.trim() && lessongPlanId) {
      const payload = {
        id: lessongPlanId,
        request: {
          comment: comment?.trim(),
          commenter_id: currentUser?.id,
        } as CreateLessonPlanCommentRequest,
      };

      const updateLessonPlanPayload = {
        ...lessongPlan,
        status: lessongPlan?.status === 'CHANGE_REQUESTED' ? 'IN_REVIEW' : lessongPlan?.status,
      };

      if (
        currentUser?.id === lessongPlan?.creator?.id &&
        lessongPlan?.status === 'CHANGE_REQUESTED'
      ) {
        handleSaveAndSubmitLessonPlant({ payload, updateLessonPlanPayload });
      } else {
        handleSaveComment({ payload });
      }
    }
  };

  return (
    <>
      <SideSheet open={open} onClose={close}>
        <Box round pad="15px" background="#fff" height="inherit" style={{ position: 'relative' }}>
          <Box margin="0 0 20px 0">
            <Text block size="18px">
              Comments
            </Text>
          </Box>
          <Box style={{ maxHeight: 'calc(100% - 160px)', overflowY: 'scroll' }}>
            {list
              ?.sort((a, b) => {
                if (moment(a?.date_created) > moment(b?.date_created)) {
                  return 1;
                } else {
                  return -1;
                }
              })
              ?.map((data, ind) => {
                const myComment = data?.commenter?.id === currentUser?.id;

                return (
                  <Box pad="15px" key={ind}>
                    <Box
                      pad="8px 0"
                      display="flex"
                      style={{
                        alignItems: 'center',
                        flexDirection: myComment ? 'row-reverse' : 'unset',
                      }}
                    >
                      <Img src={data?.commenter?.profile_pic} height="25px" width="25px" />
                      <Box pad="0 8px" style={{ textAlign: myComment ? 'right' : 'unset' }}>
                        <Text>{nameOrder({ data: data?.commenter })}</Text>
                        <br />
                        <Text size="9px" block>
                          @{' '}
                          {data?.date_created
                            ? moment(data?.date_created).format('DD/MM/YYYY HH:mm A')
                            : '-- --'}
                        </Text>
                      </Box>
                    </Box>
                    <Box display="flex">
                      <CommentBox style={{ marginLeft: myComment ? 'auto' : 'unset' }}>
                        <Text style={{ lineHeight: 1.5 }}>{data.comment}</Text>
                      </CommentBox>
                    </Box>
                  </Box>
                );
              })}
          </Box>

          <Box
            pad="10px"
            style={{
              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
              position: 'absolute',
              bottom: '5px',
              width: 'calc(100% - 30px)',
            }}
          >
            <PrimaryTextArea
              value={comment}
              onChange={(e) => setComment(e?.target?.value ?? '')}
              name={'comment_box'}
              placeholder="Enter comment here..."
              width="100%"
            />
            <Box pad="5px 0">
              <Button
                loading={loading || loadingEdit}
                disabled={loading || loadingEdit}
                onClick={() => onSubmit()}
              >
                {`${
                  currentUser?.id === lessongPlan?.creator?.id &&
                  lessongPlan?.status === 'CHANGE_REQUESTED'
                    ? 'Save & Submit lesson plant'
                    : 'Save Comment'
                }`}{' '}
              </Button>
            </Box>
          </Box>
        </Box>
      </SideSheet>
    </>
  );
};

export default CommentModal;
