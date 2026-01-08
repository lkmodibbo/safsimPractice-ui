import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { I } from 'pages/student-management/styles';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type Props = {
  open: boolean;
  loading: boolean;
  close(): void;
  approveResults: any;
  arm?: string;
  classLevel: string;
};

const LevelApprovalWarningModal = ({
  open,
  close,
  approveResults,
  loading,
  classLevel,
  arm,
}: Props) => {
  const text = arm?.length ? `${classLevel} ${arm}` : `${classLevel}`;
  const width = useBreakpointValue({ base: '90%', md: '60vw', lg: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Approve Class result</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-flag"></I>
            <p>
              {`This action would approve all results in ${text}. Are you
              sure you want to carry on?`}
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={loading} onClick={approveResults}>
              Yes, Approve all results
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default LevelApprovalWarningModal;
