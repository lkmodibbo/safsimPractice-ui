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
import SendLinkSVG from 'assets/sendlink.svg';
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

interface ISendBulkActivationModal {
  close: (val: boolean) => void;
  open: boolean;
  isLoading: boolean;
  sendAtivationLink: (userType: string) => void;
}

const SendBulkActivationModal = ({
  close,
  open,
  isLoading,
  sendAtivationLink,
}: ISendBulkActivationModal) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={SendLinkSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              Send Bulk Activation Link
            </Text>
          </Grid>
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
                onClick={sendAtivationLink}
                style={{ width: '100%' }}
              >
                Yes, send
              </Button>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SendBulkActivationModal;
