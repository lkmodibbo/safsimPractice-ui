import { Box, Button, Modal, ModalBody, Spacer, Text } from '@flexisaf/flexibull2';
import OTPSVG from 'assets/otp.svg';
import { useEffect, useState } from 'react';
import OtpInput from 'react-otp-input';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useResendLink from '../hooks/useResendLink';
import useVerifyOtp from '../hooks/useVerifyOtp';

const OTPDiv = styled.div`
  margin: 30px auto;
  width: 80%;
`;

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  callback?: () => void;
  email?: string;
}

const AccountVerificationModal = ({ email, isOpen, onClose, callback }: IProps) => {
  const width = useBreakpointValue({
    base: '97%',
    md: '500px',
  });

  const schoolInfo = useSelector(selectSchoolInfo);
  const [code, setCode] = useState('');

  const { loading, verifyOtp } = useVerifyOtp();
  const { resendLink, loading: resendingLink } = useResendLink();

  useEffect(() => {
    if (!email) {
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  return (
    <Modal open={isOpen}>
      <ModalBody width={width}>
        <Box pad="30px">
          <img
            src={schoolInfo?.basic_school_information_dto?.logo || ''}
            alt="School logo"
            height="30"
          />
        </Box>
        <>
          <Box pad="60px 50px 0 50px">
            <Box align="center" pad="20px 0 0 0">
              <img src={OTPSVG} height="100px" />
            </Box>
            <Box align="center">
              <h3>Verify OTP</h3>
              <Text style={{ lineHeight: '18px' }}>
                An OTP code has been sent to <b>{email}</b>'s inbox. Also check your spam/junk
                folder if you don't receive the code.
              </Text>
            </Box>
          </Box>
          <OTPDiv pad="30px 10px" align="center" justify="center">
            <OtpInput
              value={code}
              onChange={(data) => setCode(data)}
              numInputs={6}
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
          <Box style={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              spaceLeft
              iconRight={<i className="flexibull-angle-right" />}
              progress={loading}
              disabled={!code || code.length < 6}
              onClick={() =>
                verifyOtp({
                  token: code,
                  email,
                  callback,
                })
              }
            >
              <Text size="11px">Verify</Text>
            </Button>
          </Box>

          <Box pad="60px 50px 50px 50px">
            <Text block size="13px" style={{ textAlign: 'center' }}>
              Haven’t received the mail yet?
            </Text>
            <Spacer space="20px" />
            <Box style={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                pale
                height={32}
                onClick={() => resendLink(email)}
                progress={resendingLink}
                iconRight={<i className="flexibull-angle-right" />}
              >
                <Text size="11px">Resend Link</Text>
              </Button>
            </Box>
          </Box>
        </>
      </ModalBody>
    </Modal>
  );
};

export default AccountVerificationModal;
