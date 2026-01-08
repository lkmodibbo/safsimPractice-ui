import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { I } from '../../../student-management/styles';

const DeleteConfigModal = ({ close, open, isLoading, configData, deleteConfigTemplate }) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Lesson Plan Configuration</h1>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box align="center">
              <I className="saf-trash"></I>
            </Box>
            <p>
              This action would delete <strong>{`${configData.name}`}</strong> from the system. Are
              you sure you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={close}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button progress={isLoading} color={Theme.PrimaryRed} onClick={deleteConfigTemplate}>
              Yes, Delete Config
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteConfigModal;
