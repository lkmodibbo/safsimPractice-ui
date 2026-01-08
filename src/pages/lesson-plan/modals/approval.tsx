import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useLessonPlanApproval from '../hooks/useApproveLessonPlan';
import useLessonPlanRefusal from '../hooks/useRejectLessonPlan';

interface IProps {
  open: boolean;
  close: (refresh?: boolean) => void;
  requestChanges?: boolean;
  title: string;
  id: string;
}

const ApprovalModal = ({ open, close, requestChanges, title, id }: IProps) => {
  const { refusalBtnLoader, rejectLessonPlan } = useLessonPlanRefusal(() => close(true));
  const { approveLessonPlan, approvalLoader } = useLessonPlanApproval(() => close(true));
  const [comment, setComment] = useState<string>('');

  return (
    <>
      {requestChanges ? (
        <Modal open={open} onClose={close}>
          <ModalBody width="40vw">
            <ModalClose onClick={close}> &times; </ModalClose>
            <Box round pad="28px" background="#fff">
              <Box margin="0 0 20px 0">
                <Text block size={Theme.H6}>
                  Reasons for correction request
                </Text>
                <Spacer space={30} />
                <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                  Why are you requesting corrections?
                </Text>
              </Box>
              <Spacer space={30} />
              <TextArea
                name="comment"
                label="Comment"
                placeholder="Comment"
                block
                required
                height="200px"
                onChange={(e) => {
                  setComment(e.target.value);
                }}
              />
            </Box>
            <ModalFooter>
              <Box align="right" pad="28px">
                <Button
                  spaceLeft
                  spaceRight
                  disabled={!comment}
                  progress={refusalBtnLoader}
                  onClick={() => rejectLessonPlan({ lesson_plan_id: id, comment: comment })}
                >
                  Submit request
                </Button>
                <Button
                  pale
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={close}
                >
                  Cancel
                </Button>
              </Box>
            </ModalFooter>
          </ModalBody>
        </Modal>
      ) : (
        <Modal open={open} onClose={close}>
          <ModalBody width="40vw">
            <ModalClose onClick={close}> &times; </ModalClose>
            <Box round pad="28px" background="#fff">
              <Box margin="0 0 20px 0">
                <Text block size={Theme.H6}>
                  {title}
                </Text>
                <Spacer space={30} />
                <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                  Are you sure you want to approve?
                </Text>
              </Box>
            </Box>
            <ModalFooter>
              <Box align="right" pad="28px">
                <Button
                  spaceLeft
                  spaceRight
                  onClick={() => approveLessonPlan(id)}
                  progress={approvalLoader}
                >
                  Approve
                </Button>
                <Button
                  pale
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={close}
                >
                  Cancel
                </Button>
              </Box>
            </ModalFooter>
          </ModalBody>
        </Modal>
      )}
    </>
  );
};

export default ApprovalModal;
