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

const DeactivateLevelModal = ({
  close,
  open,
  deactivateClassLevel,
  buttonLoading,
  data,
  resetModal,
}) => {
  const activate = data?.active_status === 'ACTIVE' ? true : false;

  const onClose = () => {
    close();
    resetModal();
  };
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>{activate ? 'Activate Class Level' : 'Deactivate Class Level'}</h1>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="max-content auto">
            <Text size={Theme.h3}>
              <i className="saf-fi-rr-flag"></i>
            </Text>
            <Text>
              This action would {activate ? 'activate' : 'deactivate'}{' '}
              <strong>{`${data?.name}`}</strong>. Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryRed}
              progress={buttonLoading}
              onClick={deactivateClassLevel}
            >
              {activate ? 'Yes, Activate Class Level' : 'Yes, Deactivate Class Level'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeactivateLevelModal;
