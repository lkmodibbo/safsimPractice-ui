import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { I } from 'pages/student-management/styles';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type Props = {
  open: boolean;
  loading: boolean;
  close(): void;
  deleteSubAssessment(): void;
};

const RemoveAssessmentScoreModal = ({ open, close, loading, deleteSubAssessment }: Props) => {
  const width = useBreakpointValue({ base: '90%', md: '60vw', lg: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Deleting Sub-assessment</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-flag"></I>
            <p>
              <b>Note:</b> that this sub-assessment has scores in it. <b>Deleting</b> this
              sub-assessment will also <b>delete</b> the <b>scores</b> associated with it. Are you
              sure you want to continue?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={loading} color={Theme.PrimaryRed} onClick={deleteSubAssessment}>
              Yes, Delete sub-assessment.
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default RemoveAssessmentScoreModal;
