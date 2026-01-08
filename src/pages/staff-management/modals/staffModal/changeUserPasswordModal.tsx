import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

import { IParentDto } from 'pages/parent-management/parent-interfaces';
import { IStaffDto } from 'pages/safsims-configuration/classArmProfile/interface';

const I = styled.i`
  font-size: 42px;
  color: ${Theme.PrimaryColor};
  text-align: center;
  align-self: center;
`;

export const P = styled.p`
  padding: 0 15px;
`;

export const ResetDiv = styled.div`
  border: 1px solid #727272;
  border-radius: 5px;
  padding: 10px;
  color: #727272;
  line-height: 12px;

  & .textHeader {
    font-size: 10px;
    margin-bottom: 4px;
    font-weight: bold;
  }
  & .text {
    font-size: 9px;
  }
`;

interface IChangePassword {
  open: boolean;
  close: (val: boolean) => void;
  buttonLoading: boolean;
  user: IStaffDto | IParentDto;
  sendPasswordResetLink: (data: { username: string }) => Promise<void>;
  type: string;
}

const ChangePassword = ({
  open,
  close,
  buttonLoading,
  user,
  sendPasswordResetLink,
  type,
}: IChangePassword) => {
  const [next, setNext] = useState(false);

  const onSubmit = async () => {
    try {
      await sendPasswordResetLink({ username: user.email });
    } catch (error) {
      Notify('An error occurred while sending the password reset link', { status: 'error' });
    }
  };

  const width = useBreakpointValue({ base: '90%', md: '40vw' });
  const height = useBreakpointValue({ base: '100%', md: 'auto' });

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width} height={height}>
        <ModalClose onClick={close}>×</ModalClose>
        <Box pad="20px 30px 0px 30px">
          <Text size={Theme.H5}>Change Password</Text>
        </Box>

        <Box pad="5px 30px 20px 30px" align="center">
          {next ? (
            <Fragment>
              <Box pad="20px 0px">
                {' '}
                {/* Adjusted padding to match the first step's height */}
                <Text align="center">
                  An email link to reset your password will be sent to {user.email} kindly check
                  your inbox.
                </Text>
              </Box>
            </Fragment>
          ) : (
            <Box align="center">
              <Box>
                <I className="saf-flag"></I>
              </Box>
              <Box>
                <Text size={Theme.Paragraph}>
                  This action will send a password reset link to this user, are you sure you want to
                  carry on?
                </Text>
              </Box>
            </Box>
          )}
        </Box>
        <ModalFooter>
          {next ? (
            <Box pad="20px" align="right">
              {width === '90%' ? (
                <Grid sm="1fr 1fr">
                  <Button
                    onClick={() => setNext(false)}
                    fontColor={Theme.PrimaryColor}
                    color={Theme.PrimaryColor}
                    pale
                    spaceRight
                    iconLeft={<i className="saf-arrow-left" />}
                    style={{ width: '100%' }}
                  >
                    Back
                  </Button>
                  <Button
                    progress={buttonLoading}
                    onClick={onSubmit}
                    color={Theme.PrimaryColor}
                    style={{ width: '100%' }}
                  >
                    Send Reset Email
                  </Button>
                </Grid>
              ) : (
                <Fragment>
                  <Button
                    onClick={() => setNext(false)}
                    fontColor={Theme.PrimaryColor}
                    color={Theme.PrimaryColor}
                    pale
                    spaceRight
                    iconLeft={<i className="saf-arrow-left" />}
                  >
                    Back
                  </Button>
                  <Button progress={buttonLoading} onClick={onSubmit} color={Theme.PrimaryColor}>
                    Send Reset Password
                  </Button>
                </Fragment>
              )}
            </Box>
          ) : (
            <Box pad="20px" align="right">
              {width === '90%' ? (
                <Grid sm="1fr 1fr">
                  <Button
                    onClick={close}
                    fontColor={Theme.PrimaryGrey}
                    color={Theme.PrimaryGrey}
                    pale
                    spaceRight
                    style={{ width: '100%' }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => setNext(true)}
                    color={Theme.PrimaryColor}
                    style={{ width: '100%' }}
                  >
                    Next
                  </Button>
                </Grid>
              ) : (
                <Fragment>
                  <Button
                    onClick={close}
                    fontColor={Theme.PrimaryGrey}
                    color={Theme.PrimaryGrey}
                    pale
                    spaceRight
                  >
                    Cancel
                  </Button>
                  <Button onClick={() => setNext(true)} color={Theme.PrimaryColor}>
                    Next
                  </Button>
                </Fragment>
              )}
            </Box>
          )}
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

ChangePassword.propTypes = {};

export default ChangePassword;
