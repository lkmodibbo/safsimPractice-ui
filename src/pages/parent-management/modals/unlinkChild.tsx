import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { nameOrder } from 'utils/utils';
import { I } from '../../student-management/styles';
import { ILinkedChild, IParentDto } from '../parent-interfaces';

interface IUnlinkChildProps {
  close: (val: boolean) => void;
  open: boolean;
  parentData: IParentDto;
  isLoading: boolean;
  student: ILinkedChild;
  unlinkChild: (data: { student_id: string; parent_id: string }) => void;
}

const UnlinkChildModal = ({
  close,
  open,
  parentData,
  isLoading,
  student,
  unlinkChild,
}: IUnlinkChildProps) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Unlink Student</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I className="saf-flag"></I>
            <p>
              This action would unlink <strong>{nameOrder({ data: student })}</strong> with the
              student ID of <strong>{`${student.student_id}`}</strong> from{' '}
              {student.gender === 'MALE' ? 'his' : 'her'}{' '}
              {student.relationship_type && student.relationship_type.toLowerCase()}{' '}
              <strong>{nameOrder({ data: parentData })}</strong>. Are you sure you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={isLoading} color={Theme.PrimaryColor} onClick={unlinkChild}>
              Yes, Unlink Student
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default UnlinkChildModal;
