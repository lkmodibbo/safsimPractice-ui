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

const DeleteClassModal = ({
  close,
  open,
  deleteClassLevel,
  classLevelData = {},
  buttonLoading,
  arm,
  data,
  resetModal,
}) => {
  const onClose = () => {
    close();
    resetModal();
  };
  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>{arm ? 'Delete Arm' : 'Delete Class Level'}</h1>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box align="center">
              <Text size={Theme.H3} color={Theme.PrimaryRed}>
                <i className="saf-fi-rr-flag"></i>
              </Text>
            </Box>
            <Text>
              This action would delete <strong>{`${data?.name}`}</strong> from the system. Are you
              sure you want to carry on
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button color={Theme.PrimaryRed} progress={buttonLoading} onClick={deleteClassLevel}>
              {arm ? 'Yes, Delete Arm' : 'Yes, Delete Class Level'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteClassModal;
