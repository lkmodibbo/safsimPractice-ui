import { Box, Button, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Img } from 'pages/staff-management/styles';
import { lighten } from 'polished';
import { useState } from 'react';
import styled from 'styled-components';
import useDisclosure from 'utils/useDisclosure/useDisclosure';

import { LessonPlanCommentDtoRes, LessonPlanDtoRes } from 'generated';
import { nameOrder } from 'utils/utils';
import ApprovalModal from '../modals/approval';
import CommentModal from '../modals/commentModal';

const StatsBox = styled.div`
  background-color: #fff;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  padding: 30px;
  position: relative;

  & i {
    position: absolute;
    color: ${(props) => (props.iconColor ? props.iconColor : Theme.PrimaryGrey)};
    display: block;
    /* top: -30px;
    left: -60px; */
    font-size: 100px;
    transform: rotate(-30deg);
  }
`;

type Props = {
  lessonPlan?: LessonPlanDtoRes;
  status?: 'APPROVED' | 'CHANGE_REQUESTED' | 'DRAFT' | 'IN_REVIEW';
  userId: string;
  approver: any;
  creatorId?: any;
  comment: LessonPlanCommentDtoRes[];
  doRefresh?: () => void;
};

const CommentButton = ({
  lessonPlan,
  onComment,
}: {
  lessonPlan?: LessonPlanDtoRes;
  onComment?: () => void;
}) => (
  <>
    <Button
      color={Theme.PrimaryWhite}
      fontColor={Theme.PrimaryFontColor}
      // pad="4px"
      onClick={() => {
        onComment?.();
      }}
      icon={<i className="saf-messages-3" style={{ fontSize: '16px' }} />}
      style={{
        position: 'relative',
        overflow: 'visible',
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        padding: '10px 10px',
        border: `1px dashed ${Theme.PrimaryGrey}`,
      }}
    >
      {(lessonPlan?.comments?.length as number) > 0 && (
        <Text
          style={{
            position: 'absolute',
            top: '-30px',
            right: '-20px',
            borderRadius: '50%',
            padding: '5px 5px',
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            backgroundColor: Theme.PrimaryBackground,
          }}
        >
          {lessonPlan?.comments?.length as number}
        </Text>
      )}
    </Button>
  </>
);

const ApprovalButtons = ({
  onChangeRequest,
  onApprove,
}: {
  onChangeRequest?: () => void;
  onApprove?: () => void;
}) => (
  <>
    <Button
      spaceLeft
      spaceRight
      color={Theme.PrimaryOrange}
      onClick={() => {
        onChangeRequest?.();
      }}
      iconLeft={
        <i
          className="saf-minus-cirlce"
          style={{ fontSize: '15px', position: 'initial', color: '#fff' }}
        ></i>
      }
    >
      Request correction
    </Button>
    <Button
      spaceLeft
      spaceRight
      color={Theme.PrimaryGreen}
      onClick={() => {
        onApprove?.();
      }}
      iconLeft={
        <i
          className="saf-like-1"
          style={{ fontSize: '15px', position: 'initial', color: '#fff' }}
        ></i>
      }
    >
      Approve
    </Button>
  </>
);

export default function ApprovalStatusComponent({
  lessonPlan,
  status,
  userId,
  approver,
  creatorId,
  comment,
  doRefresh,
}: Props) {
  let component = <></>;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [requestChanges, setRequestChanges] = useState<boolean>(false);
  const [commentModal, setCommentModal] = useState(false);

  const { id } = lessonPlan ? lessonPlan : { id: null };

  switch (true) {
    case status === 'APPROVED':
      component = (
        <StatsBox
          iconColor={lighten(0.2, Theme.PrimaryGreen)}
          style={{
            padding: '15px 30px',
            backgroundColor: '#EDF5F0',
            border: 'none',
            overflow: 'hidden',
            width: '300px',
          }}
        >
          <Box style={{ zIndex: 3, position: 'relative' }}>
            <Grid default="auto max-content" alignItems="center">
              <Box>
                <Text size={Theme.H6} color={Theme.PrimaryGreen}>
                  {' '}
                  Approved by
                </Text>
                <Spacer space={15} />
                <Box
                  display="inline-flex"
                  style={{
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Img
                    src={
                      `${approver?.profile_pic}?id=${Date.now()}` ||
                      'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                    }
                    height="30px"
                    width="30px"
                  />
                  <Box style={{ marginLeft: '10px' }}>
                    <Text block>{nameOrder({ data: approver })}</Text>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Box>
          <i
            className="saf-like-1"
            style={{ marginTop: '-75px', fontSize: '55px', marginLeft: '210px' }}
          />
          <i
            className="saf-like-1"
            style={{ marginTop: '-110px', fontSize: '35px', marginLeft: '230px' }}
          />
          <i
            className="saf-like-1"
            style={{ marginTop: '-10px', fontSize: '35px', marginLeft: '210px' }}
          />
        </StatsBox>
      );
      break;
    case (userId === creatorId || userId === approver?.id) && status === 'CHANGE_REQUESTED':
      component = (
        <CommentButton
          lessonPlan={lessonPlan}
          onComment={() => {
            setCommentModal(true);
          }}
        />
      );
      break;
    case userId === approver?.id && status === 'IN_REVIEW':
      component = (
        <Grid default="max-content max-content auto" alignItems="center">
          <ApprovalButtons
            onChangeRequest={() => {
              setRequestChanges(true);
              onOpen();
            }}
            onApprove={() => {
              setRequestChanges(false);
              onOpen();
            }}
          />
          {(lessonPlan?.comments?.length as number) > 0 && (
            <CommentButton
              lessonPlan={lessonPlan}
              onComment={() => {
                setCommentModal(true);
              }}
            />
          )}
        </Grid>
      );
      break;
    default:
      component = (
        <>
          {(lessonPlan?.comments?.length as number) > 0 && status === 'IN_REVIEW' && (
            <CommentButton
              lessonPlan={lessonPlan}
              onComment={() => {
                setCommentModal(true);
              }}
            />
          )}
        </>
      );
  }
  return (
    <>
      {component}
      <CommentModal
        open={commentModal}
        close={() => setCommentModal(false)}
        comments={comment}
        onCommentSaved={doRefresh}
        lessongPlan={lessonPlan}
      />
      <ApprovalModal
        title="Approval"
        requestChanges={requestChanges}
        open={isOpen}
        close={(refresh) => {
          onClose();
          if (refresh && typeof doRefresh === 'function') {
            doRefresh();
          }
        }}
        id={id as string}
      />
    </>
  );
}
