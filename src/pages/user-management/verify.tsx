import { Box, Button, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import verified from 'assets/emailVerified.svg';
import Logo from 'assets/safsims.svg';
import singleBg from 'assets/singleBg.svg';
import verifiedFail from 'assets/verification-fail.svg';
import { Theme } from 'config/theme';
import qs from 'query-string';
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { clearPrivileges } from 'redux/privileges/actions';
import { logoutUser, setCurrentStaffSubjects, verifyNewEmailStart } from 'redux/users/actions';

interface VerifyPageProps {
  logout: () => void;
  verifyNewEmail: (data: any, callBack: (status: boolean) => void, callback2: () => void) => void;
  resetPrivileges: () => void;
  currentStaffSubjects: (data: any) => void;
}

const VerifyPage: React.FC<VerifyPageProps> = ({
  logout,
  verifyNewEmail,
  resetPrivileges,
  currentStaffSubjects,
}) => {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(false);
  const history = useNavigate();

  useEffect(() => {
    const { user_id, email, code, user_type } = qs.parse(window.location.search);
    verifyNewEmail(
      {
        user_id,
        email,
        code,
        user_type,
      },
      (status) => setStatus(status),
      () => setLoading(false),
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    logout();
    resetPrivileges();
    currentStaffSubjects([]);
    history('/');
  };

  return (
    <Box relative pad="30px" style={{ overflow: 'hidden' }} maxHeight="100vh" height="100vh">
      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box margin="5% auto" width="35vw" align="center">
          <img src={status ? verified : verifiedFail} />
          <Spacer space="20px" />
          <h2>{status ? 'Email Address Updated' : 'Email Verification Link Expired'}</h2>
          <Spacer space="10px" />
          <Text block size="16px" style={{ lineHeight: '25px' }}>
            {status
              ? 'Congrats your email address has been verified and updated Please login back into your account.'
              : 'This email verification link has expired and no longer be used to verify your new email, Please repeat the process again to get yourself a new link.'}
          </Text>
          <Spacer space="40px" />
          <Button onClick={handleLogout}>Login Here</Button>
          <Spacer space="100px" />
          <img src={Logo} />
        </Box>
      )}

      <img src={singleBg} style={{ position: 'absolute', bottom: '-80px', right: '-100px' }} />
    </Box>
  );
};

const mapDispatchToProps = (dispatch) => ({
  logout: () => dispatch(logoutUser()),
  verifyNewEmail: (data, callBack, callback2) =>
    dispatch(verifyNewEmailStart(data, callBack, callback2)),
  resetPrivileges: () => dispatch(clearPrivileges()),
  currentStaffSubjects: (data) => dispatch(setCurrentStaffSubjects(data)),
});

export default connect(null, mapDispatchToProps)(VerifyPage);
