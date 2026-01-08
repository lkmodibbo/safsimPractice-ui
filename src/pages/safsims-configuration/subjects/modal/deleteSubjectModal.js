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
import DeleteSVG from 'assets/delet-svg.svg';
import { Theme } from 'config/theme';

const DeleteSubjectModal = ({ onClose, open, subjectData, buttonLoading, deleteSubject }) => {
  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box align="center">
              <img src={DeleteSVG} />
            </Box>
            <Text bold size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Subject
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete <strong>{`${subjectData.subject_name}`}</strong> from the
              system. <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={buttonLoading} color={Theme.PrimaryRed} onClick={deleteSubject}>
              Yes, Delete Subject
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteSubjectModal;
