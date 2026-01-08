import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';

const I = styled.i`
  font-size: 36px;
  color: ${Theme.PrimaryRed};
  text-align: left;
  align-self: left;
`;

const DeleteConfigurationModal = ({ onClose, open, deleteConfiguration, loading, title }) => {
  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Configuration</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-flag"></I>
            <p>
              This action would delete <strong>{`${title}`}</strong> from the system. Are you sure
              you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={loading} color={Theme.PrimaryRed} onClick={deleteConfiguration}>
              Yes, Delete Configuration
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteConfigurationModal;
