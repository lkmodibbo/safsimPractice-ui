import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { I } from '../../../student-management/styles';

type Props = {
  onClose(): void;
  open: boolean;
  skillGroupData: Record<string, any>;
  buttonLoading: boolean;
  deleteSkillGroup(): void;
};

const DeleteSkillGroupModal = ({
  onClose,
  open,
  skillGroupData,
  buttonLoading,
  deleteSkillGroup,
}: Props) => {
  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Skill Group</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-flag"></I>
            <p>
              This action would delete <strong>{`${skillGroupData.group_name}`}</strong> from the
              system. Are you sure you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={buttonLoading} color={Theme.PrimaryRed} onClick={deleteSkillGroup}>
              Yes, Delete Skill Group
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteSkillGroupModal;
