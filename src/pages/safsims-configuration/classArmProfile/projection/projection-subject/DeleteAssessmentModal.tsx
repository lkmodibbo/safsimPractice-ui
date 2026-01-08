import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useStudentProjectionAssessment } from '../hooks/useStudentProjectionAssessment';

export const DeleteAssessmentModal = ({
  open,
  close,
  classLevelId,
  date,
  studentId,
  subjectId,
  weeklyAssessmentId,
  callback,
}) => {
  const { deleteStudentProjectionAssessment, loadingSave } = useStudentProjectionAssessment();
  const onDelete = async () => {
    const payload = {
      classLevelId,
      date,
      studentId,
      subjectId,
      weeklyAssessmentId,
    } as {
      classLevelId: string;
      date: string;
      studentId: string;
      subjectId: string;
      weeklyAssessmentId: string;
    };

    const { success, response } = await deleteStudentProjectionAssessment(payload);
    if (success) {
      callback();
    }
  };
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="350px">
        <ModalClose onClick={close} style={{ top: '4px', right: '5px' }}>
          &times;
        </ModalClose>
        <Box pad="30px">
          <Text block bold size={Theme.H6} style={{ fontSize: '700' }}>
            Delete Assessment Record
          </Text>
        </Box>
        <Box pad="35px 30px" style={{ background: '#FFF' }}>
          <Text>
            You are about to permanently delete the record for the date of{' '}
            <b>{moment(date).format('ll')}</b>. This action cannot be undone!
            <br /> Are you sure you want to continue?
          </Text>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale color="rgba(0,0,0,0)" onClick={close} fontColor={Theme.PrimaryGrey}>
              Close
            </Button>
            <Button
              disabled={loadingSave}
              progress={loadingSave}
              color={Theme.PrimaryRed}
              onClick={() => onDelete()}
            >
              Delete
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};
