import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

interface IChangeEmailModal {
  id: string;
  handleChangeEmail: (user_id: string, email: string) => void;
  close: (val: boolean) => void;
  open: boolean;
  isLoading: boolean;
  oldEmail: any;
}

const ChangeEmailModal = ({
  id,
  handleChangeEmail,
  close,
  open,
  isLoading,
  oldEmail,
}: IChangeEmailModal) => {
  const [email, setEmail] = useState('');

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text block size={Theme.H5}>
            Change Email
          </Text>
          <Spacer />
          <Text size={Theme.Paragraph}>
            This action will send a confirmation to the current email.
          </Text>
        </Box>
        <Box pad="30px">
          <Input
            style={{ width: '100%' }}
            name="search"
            placeholder="Enter new email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            {width === '90%' ? (
              <Grid sm="1fr 1fr">
                <Button
                  pale
                  onClick={close}
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button
                  disabled={!email}
                  progress={isLoading}
                  color={Theme.PrimaryBlue}
                  style={{ width: '100%' }}
                  onClick={() => {
                    if (email === oldEmail) {
                      Notify('Please enter a different email.', {
                        status: 'error',
                        position: 'top-right',
                      });
                    } else {
                      handleChangeEmail(id, email);
                    }
                  }}
                >
                  Proceed
                </Button>
              </Grid>
            ) : (
              <Fragment>
                <Button
                  pale
                  onClick={close}
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  Cancel
                </Button>
                <Button
                  disabled={!email}
                  progress={isLoading}
                  color={Theme.PrimaryBlue}
                  onClick={() => {
                    if (email === oldEmail) {
                      Notify('Please enter a different email.', {
                        status: 'error',
                        position: 'top-right',
                      });
                    } else {
                      handleChangeEmail(id, email);
                    }
                  }}
                >
                  Proceed
                </Button>
              </Fragment>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ChangeEmailModal;
