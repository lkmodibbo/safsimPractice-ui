import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';

import { Theme } from 'config/theme';

const DeleteScheduleModal = ({ close, open, deleteSchedule, buttonLoading }) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete period</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <p>
            This action would delete this period from the system. Are you sure you want to carry on?
          </p>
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
            <Button process={buttonLoading} color={Theme.PrimaryRed} onClick={deleteSchedule}>
              Yes, Delete Period
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteScheduleModal;
