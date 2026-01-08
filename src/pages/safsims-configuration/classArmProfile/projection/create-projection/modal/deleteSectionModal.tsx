import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { WeeklyAssessmentDto, WeeklyAssessmentQuestionDto } from 'generated';
import { useAssessmentSection } from 'pages/safsims-configuration/classArmProfile/hooks/useAssessmentSection';
import { useCallback } from 'react';

interface IProps {
  open: string | boolean;
  close: () => void;
  callback?: any;
  activeSection: WeeklyAssessmentDto | null;
  assessmentQuestions: WeeklyAssessmentQuestionDto[];
}

const DeleteSectionModal = ({
  open,
  close,
  callback,
  activeSection,
  assessmentQuestions,
}: IProps) => {
  const { loadingSave, deleteAssessmentSection } = useAssessmentSection();

  const onSubmit = async () => {
    if (activeSection?.id) {
      const { success } = await deleteAssessmentSection(activeSection?.id);
      if (success) {
        callback();
        onClose();
      }
    }
  };

  const onClose = useCallback(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [close]);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="30vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px"> Delete Section</Text>

          <Box pad="30px 0 0 0">
            You are about to Delete the assessment section <b>{activeSection?.title}</b> which
            contains <b>{assessmentQuestions?.length ?? 0}</b> questions.
            <Spacer />
            Click on the button below to confirm.
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" margin="0px 0 0" pad="20px 30px" background="#fff">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button
              disabled={loadingSave}
              loading={loadingSave}
              onClick={onSubmit}
              color={Theme.PrimaryRed}
            >
              Confirm
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteSectionModal;
