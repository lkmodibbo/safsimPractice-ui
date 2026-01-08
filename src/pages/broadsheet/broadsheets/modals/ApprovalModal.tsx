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
import ApprovalSVG from 'assets/approval.svg';
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

interface IApprovalModal {
  close: () => void;
  open: boolean;
  isLoading: boolean;
  onApprove: () => void;
}

const ApprovalModal = ({ close, open, isLoading, onApprove }: IApprovalModal) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Box
            pad="20px"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={ApprovalSVG} />
          </Box>
          <Text size={Theme.H5} style={{ fontWeight: '600' }}>
            Are you sure to approve this result?
          </Text>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr 1fr">
              <Button
                pale
                onClick={close}
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
                spaceRight
                style={{ width: '100%' }}
              >
                Cancel
              </Button>
              <Button
                disabled={isLoading}
                progress={isLoading}
                color={Theme.PrimaryGreen}
                onClick={() => onApprove()}
                style={{ width: '100%' }}
              >
                Yes, Approve
              </Button>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ApprovalModal;
