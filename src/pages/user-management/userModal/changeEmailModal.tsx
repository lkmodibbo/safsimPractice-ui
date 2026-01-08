import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import MailSent from 'assets/mailSent.svg';
import OTPSVG from 'assets/otp.svg';
import { Theme } from 'config/theme';
import { FormComponentProps, createForm } from 'rc-form';
import React, { Fragment, useState } from 'react';
import OtpInput from 'react-otp-input';
import styled from 'styled-components';

import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useDispatch, useSelector } from 'react-redux';
import { changeUsernameStart, sendOTPStart } from 'redux/users/actions';
import { selectButtonLoading } from 'redux/users/selectors';
import { ChangeEmailProps } from '../interface';

const OTPDiv = styled.div`
  margin: 30px auto;
  width: 80%;
`;

const ChangeEmail: React.FC<ChangeEmailProps & FormComponentProps> = ({
  open,
  onClose,
  form,
  user,
}) => {
  const [step, setStep] = useState('email');
  const [otp, setOTP] = useState(' ');
  const [new_email, setNewEmail] = useState(null);
  const buttonLoading = useSelector(selectButtonLoading);
  const dispatch = useDispatch();

  const { getFieldProps, getFieldError, validateFields } = form;

  let errors: string | null;

  const checkMustNotBeCurrentEmail = (email) => {
    if (email === user.email) {
      Notify('Please input another email, that is not current email.', { status: 'error' });
    } else {
      setNewEmail(email);
      dispatch(
        changeUsernameStart(
          {
            user_type: user.user_type.toUpperCase(),
            user_id: user.id,
          },
          () => setStep('otp'),
        ),
      );
    }
  };

  const handleChangeEmail = () => {
    validateFields((err, values) => {
      if (!err) {
        if (values.email === values.confirm_email) {
          checkMustNotBeCurrentEmail(values.email);
        } else {
          Notify('Emails must match', { status: 'error' });
        }
      }
    });
  };

  const handleSendOTP = () => {
    dispatch(
      sendOTPStart(
        {
          code: otp,
          user_id: user.id,
          email: new_email,
          first_name: user.first_name,
          verification_link: `${window.location.origin}/verify?user_id=${
            user.id
          }&user_type=${user.user_type.toUpperCase()}&email=${new_email}&code=`,
        },
        () => setStep('mail-sent'),
      ),
    );
  };

  const handleChange = (otp) => setOTP(otp);

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="400px">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        {step === 'email' ? (
          <Fragment>
            <Box pad="20px 30px 10px 30px">
              <h2>Change Email</h2>
            </Box>
            <Box pad="10px 30px 20px 30px">
              <Box pad="22px 0">
                <PrimaryInput
                  width="100%"
                  type="email"
                  placeholder="Enter email address"
                  label="New Email Address"
                  required
                  error={(errors = getFieldError('email') ? 'Email is required' : null)}
                  {...getFieldProps('email', {
                    rules: [{ type: 'email', required: true }],
                  })}
                />
              </Box>

              <Box pad="22px 0">
                <PrimaryInput
                  width="100%"
                  type="email"
                  placeholder="Enter confirm email address"
                  label="Confirm Email Address"
                  required
                  error={
                    (errors = getFieldError('confirm_email') ? 'Confirm Email is required' : null)
                  }
                  {...getFieldProps('confirm_email', {
                    rules: [{ type: 'email', required: true }],
                  })}
                />
              </Box>
            </Box>
          </Fragment>
        ) : null}

        {step === 'otp' ? (
          <Fragment>
            <Box pad="60px 50px 0 50px">
              <Box align="center" pad="20px 0 0 0">
                <img src={OTPSVG} height="100px" />
              </Box>
              <Box align="center">
                <h3>Verify OTP</h3>
                <Text style={{ lineHeight: '18px' }}>
                  An OTP code has been sent to <b>{user.email}</b> inbox, and also check your
                  spam/junk mail for link.
                </Text>
              </Box>
            </Box>
            <OTPDiv pad="30px 10px" align="center" justify="center">
              <OtpInput
                value={otp}
                onChange={handleChange}
                numInputs={5}
                inputStyle={{
                  width: '3rem',
                  height: '3rem',
                  margin: '0 .5rem',
                  fontSize: '2rem',
                  borderRadius: 4,
                  border: '1px solid rgba(0,0,0,0.3)',
                }}
              />
            </OTPDiv>
          </Fragment>
        ) : null}

        {step === 'mail-sent' ? (
          <Fragment>
            <Box align="center" pad="60px 50px 30px 50px">
              <img src={MailSent} height="100px" />
              <h3>Verification Link Sent</h3>
              <Text style={{ lineHeight: '18px' }}>
                A verification link has been sent to <b>{new_email}</b> inbox, and also check your
                spam/junk mail for link.
              </Text>
            </Box>
          </Fragment>
        ) : null}

        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={onClose}
              fontColor={Theme.PrimaryGrey}
              color={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            {step === 'email' ? (
              <Button progress={buttonLoading} onClick={handleChangeEmail}>
                Change Email
              </Button>
            ) : null}
            {step === 'otp' ? (
              <Button onClick={handleSendOTP} disabled={otp.length !== 5} progress={buttonLoading}>
                Submit
              </Button>
            ) : null}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(ChangeEmail);
