import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import { StudentBioType } from '../student-interfaces';
import { I } from '../styles';

type Props = {
  close(): void;
  open: boolean;
  parent;
  isLoading: boolean;
  student: StudentBioType;
  unlinkParent: (val: any) => void;
};

const UnlinkParentModal = ({ close, open, parent, isLoading, student, unlinkParent }: Props) => {
  function handleUnlinkParent() {
    unlinkParent({
      student_id: student?.id,
      parent_id: parent.parent_id,
    });
  }
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text size={Theme.H6}>Unlink Parent</Text>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box>
              <I className="saf-fi-rr-flag"></I>
            </Box>
            <Text>
              This action would unlink <strong>{nameOrder({ data: student })}</strong> with the
              student ID of <strong>{`${student?.student_id}`}</strong> from{' '}
              {student?.gender === 'MALE' ? 'his' : 'her'}{' '}
              <strong>{`${parent.relationship} `}</strong> {nameOrder({ data: parent })}. Are you
              sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading}
              color={Theme.PrimaryColor}
              onClick={() => handleUnlinkParent()}
            >
              Yes, Unlink Parent
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default UnlinkParentModal;
