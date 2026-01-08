import {
  Avatar,
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { TeacherMadrasaExamStatusResponse, ToggleStudentExamReadinessRequest } from 'generated';
import { getOrdinalSuffix, nameOrder } from 'utils/utils';
import useMarkExamReady from './hooks/useMarkExamReady';

type MarkReadyModalProps = {
  open: boolean;
  onClose: () => void;
  data?: TeacherMadrasaExamStatusResponse;
  callBack: () => void;
};

const MarkReadyModal = ({ open, onClose, data, callBack }: MarkReadyModalProps) => {
  const studentName = nameOrder({ data: data?.student }) ?? '';

  const { loadingSave, putMarkExamReady } = useMarkExamReady();
  const onSubmit = async () => {
    const payload: ToggleStudentExamReadinessRequest = {
      exam_id: data?.exam_status?.id as string,
      student_id: data?.student?.id as string,
    };
    const { success } = await putMarkExamReady(payload);

    if (success) {
      callBack();
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="45vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px">Mark as ready for exam</Text>
          <Spacer />
          <Box pad="20px">
            <Box margin="auto" style={{ textAlign: 'center' }}>
              {data?.student?.profile_picture && (
                <Avatar src={data?.student?.profile_picture} size="60px" round />
              )}
              <Text block>{studentName}</Text>
              <Text block color={Theme.PrimaryBlue}>
                {data?.student?.student_id}
              </Text>
              <Box
                pad="40px 0 10px"
                margin="15px 0 0 0"
                style={{ borderTop: `0.5px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Select
                  label="Exam to be taken"
                  placeholder="Select Exam ..."
                  options={[]}
                  value={{ label: data?.exam_status?.title, value: data?.exam_status?.status }}
                />
              </Box>
            </Box>
          </Box>
          <Box pad="10px" style={{ borderRadius: Theme.SecondaryRadius, background: '#FAFAFA' }}>
            <Text>
              This is {studentName}'s{' '}
              <b>{getOrdinalSuffix((data?.exam_status?.attempts || 0) + 1)} attempt</b> on this
              exam.{' '}
            </Text>
          </Box>
        </Box>
        <ModalFooter>
          <Box display="flex" margin="0px 0 0" pad="20px 30px" background="#fff">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button
              progress={loadingSave}
              onClick={() => onSubmit()}
              style={{ marginLeft: 'auto' }}
            >
              <Text>Mark {data?.exam_status?.status === 'NOT_READY' ? '' : 'Not'} Ready</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default MarkReadyModal;
