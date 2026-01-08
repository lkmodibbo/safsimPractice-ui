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
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const AssignDefaultAccountModal = ({
  close,
  open,
  bankAccountData,
  isLoading,
  assignDefaultAccount,
}) => {
  const width = useBreakpointValue({ base: '90%', md: '40vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Assign Default Bank Account</h1>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box align="center">
              <Text size={Theme.H3} color={Theme.PrimaryGreen}>
                <i className="saf-fi-rr-flag"></i>
              </Text>
            </Box>
            <Text>
              This action would assign bank Account with the name:{' '}
              <strong>{bankAccountData.account_name}</strong> and number:{' '}
              <strong>{bankAccountData.account_number}</strong> as the new default account number
              for the school. Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={isLoading} color={Theme.PrimaryGreen} onClick={assignDefaultAccount}>
              Yes, Assign this Bank Account
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssignDefaultAccountModal;
