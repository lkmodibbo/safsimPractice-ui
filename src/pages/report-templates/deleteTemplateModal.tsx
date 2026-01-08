import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';

import { Theme } from 'config/theme';

const DeleteTemplateModal = ({ close, open, templateData, deleteTemplate, buttonLoading }) => {
  const handleDelete = () => {
    deleteTemplate(templateData?.id);
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Template</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <p>
            This action would delete{' '}
            <strong>
              <b>{`${templateData.name}`}</b>
            </strong>{' '}
            from the system. Are you sure you want to carry on?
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
            <Button progress={buttonLoading} color={Theme.PrimaryRed} onClick={handleDelete}>
              Yes, Delete Template
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteTemplateModal;
