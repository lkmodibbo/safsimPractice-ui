import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { I } from 'pages/student-management/styles';

const RemoveStudentModal = ({
  close,
  open,
  buttonLoading,
  child,
  removeStudent,
  arm,
  term,
  classLevel,
  refetchClassMembers,
}) => {
  const handleDelete = () => {
    removeStudent({
      id: child?.id,
      classLevelId: classLevel.id,
      armId: arm?.id,
      sessionId: term?.session.id,
      termId: term?.term_id,
      refetchClassMembers,
    });
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Remove Student From Class</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%" lr="repeat(2, 1fr)">
            <I className="saf-fi-rr-flag"></I>
            <p>
              This action would delete <strong>{child?.name}</strong> from the class. Are you sure
              you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={close}
            >
              Cancel
            </Button>
            <Button color="#EA2A8A" progress={buttonLoading} onClick={() => handleDelete()}>
              Yes, Remove Student
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default RemoveStudentModal;
