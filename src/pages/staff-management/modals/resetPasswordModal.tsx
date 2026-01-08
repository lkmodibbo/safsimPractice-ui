import {
  Box,
  Button,
  CardSelector,
  Grid,
  Input,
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

interface IResetPassword {
  open: boolean;
  close: (val: boolean) => void;
  buttonLoading: boolean;
  user: IStaffDto | IParentDto;
  adminResetPassword: (data: { user_id: string; password: string }) => Promise<void>;
  sendPasswordResetLink: (data: { username: string }) => Promise<void>;
  type: string;
}

const ResetPassword = ({
  open,
  close,
  buttonLoading,
  user,
  adminResetPassword,
  sendPasswordResetLink,
  type,
}: IResetPassword) => {
  const [next, setNext] = useState(false);
  const [toggle, setToggle] = useState('Reset Link');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const userId = user[`${type}_ums_id`];

  const validatePassword = async (value: string): Promise<string> => {
    const minLength = value.length >= 8;
    const hasUppercase = /[A-Z]/.test(value);
    const hasLowercase = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    if (!minLength) {
      return 'Password must be at least 8 characters long';
    }
    if (!hasUppercase) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!hasLowercase) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!hasNumber) {
      return 'Password must contain at least one number';
    }
    if (!hasSpecialChar) {
      return 'Password must contain at least one special character';
    }
    return '';
  };

  const onSubmit = async () => {
    try {
      const data = {
        user_id: userId,
        password,
      };
      if (toggle === 'Create Password') {
        if (data.password === '') {
          Notify('Please enter the new password', { status: 'error' });
          return;
        }
        const error = await validatePassword(password);
        if (error) {
          Notify(error, { status: 'error' });
          return;
        }
        await adminResetPassword(data);
      } else {
        await sendPasswordResetLink({ username: user.email });
      }
    } catch (error) {
      Notify('An error occurred while resetting the password', { status: 'error' });
    }
  };

  const handlePasswordChange = async (value: string) => {
    setPassword(value);
    setPasswordError(await validatePassword(value));
  };

  const width = useBreakpointValue({ base: '90%', md: '40vw' });

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>×</ModalClose>
        <Box pad="20px 30px 0px 30px">
          <Text size={Theme.H5}>Reset Password</Text>
        </Box>
        {next ? (
          <Box pad="5px 30px 20px 30px" align="center">
            <Text size={Theme.Paragraph} block>
              How would you want to reset this user's password
            </Text>
          </Box>
        ) : null}

        <Box pad="40px 30px">
          {next ? (
            <Fragment>
              <Grid default="1fr 1fr">
                {userId && (
                  <CardSelector
                    checked={toggle === 'Create Password'}
                    onClick={(e) => setToggle('Create Password')}
                    name="custom"
                    value="1"
                    view="custom"
                    space="0px"
                    label="Create Password"
                    type="radio"
                  >
                    <Box pad="0 20px 5px 45px">
                      <Text>Input a password in the field provided below</Text>
                    </Box>
                  </CardSelector>
                )}
                <CardSelector
                  checked={toggle === 'Reset Link'}
                  onClick={(e) => setToggle('Reset Link')}
                  name="custom"
                  value="2"
                  view="custom"
                  space="0px"
                  label="Reset Link"
                  type="radio"
                >
                  <Box pad="0px 20px 5px 45px" radius="high">
                    <Text>An email link will be sent to the user's mail</Text>
                  </Box>
                </CardSelector>
              </Grid>
              {toggle === 'Create Password' ? (
                <Box pad="20px 0 20px 0">
                  <Box pad="0px 0 30px 0"></Box>
                  <Box pad="10px 0 10px 10px">
                    <Input
                      name="password"
                      label="Enter Password"
                      placeholder="password"
                      block
                      defaultValue={password}
                      spaceBottom="5px"
                      onKeyUp={(e) => handlePasswordChange(e.target.value)}
                    />
                    {passwordError ? <Text color="red">{passwordError}</Text> : null}
                  </Box>
                  <Box pad="10px 0 0 0"></Box>
                </Box>
              ) : (
                <Box pad="80px 0px"></Box>
              )}
            </Fragment>
          ) : (
            <Box align="center">
              <Box>
                <I className="saf-flag"></I>
              </Box>
              <Box>
                <Text size={Theme.Paragraph}>
                  This action will reset the password of this user, are you sure you want to carry
                  on?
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
                    {toggle === 'Create Password' ? 'Reset Password' : 'Send Reset Email'}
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
                    {toggle === 'Create Password' ? 'Reset Password' : 'Send Reset Email'}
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
ResetPassword.propTypes = {};

export default ResetPassword;
