import { Box, Button, CardSelector, Layout, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import useSchoolSwitch from 'general-hooks/useSchoolSwitch';
import localforage from 'localforage';
import { useCallback, useEffect } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';
import { selectUserTypes } from 'redux/users/selectors';
import config from 'utils/config';
import { school_id } from 'utils/constants';
import useLoginResponse from './hooks/useLoginResponse';

const { API_BASE_URL } = config;

const SwitchAuth = () => {
  const { email, token } = useParams();

  const { checkOnboardingStatus } = useOnboarding();

  const { userType, setUserType, handleLoginResponse, handleRedirect, logOut } = useLoginResponse({
    checkOnboardingStatus: checkOnboardingStatus,
  });

  const { postSwitchSchool, loadingFetch } = useSchoolSwitch();

  const onSwitchLogin = useCallback(async () => {
    if (email && token) {
      const { success, response, data } = await postSwitchSchool({
        loginRequest: { username: email },
        token,
      });
      if (success) {
        const ums_login_response = data?.ums_login_response ?? {};
        await localforage.setItem('access_token', ums_login_response?.access_token);
        await localforage.setItem('refresh_token', ums_login_response?.refresh_token);
        handleLoginResponse(response);
      } else {
        goHome();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, postSwitchSchool, token]);

  useEffect(() => {
    if (email && token) {
      onSwitchLogin();
    }
  }, [onSwitchLogin, email, token]);

  const isSuperAdmin = useSelector(select_super_admin);
  const isAdmin = useSelector(select_school_admin);
  const isDirector = useSelector(select_school_director);
  const userTypes = useSelector(selectUserTypes);

  const onProceed = () => {
    const userRoles = { isSuperAdmin, isAdmin, isDirector };
    handleRedirect({
      userTypes,
      userRoles,
    });
  };

  const goHome = () => {
    window.location.href = `${API_BASE_URL?.replace('api', school_id)}/login`;
  };

  return (
    <Layout theme={Theme}>
      <Box pad="20px" display="flex">
        {loadingFetch && <Loader style={{ margin: 'auto' }} />}

        {!loadingFetch && userTypes?.length > 1 ? (
          <Box style={{ margin: 'auto' }}>
            <Text block capitalize size="1.8rem">
              Welcome Back
            </Text>
            <Box height="0.5rem" />
            <Text>Choose account type &nbsp; </Text>
            <br />
            <br />
            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <Box pad="30px" align="center">
                    <CardSelector
                      name="select"
                      value="staff"
                      view="icon"
                      label="Staff"
                      iconSize="30px"
                      size="166px"
                      icon={<i className="saf-teacher" />}
                      onChange={(e) => setUserType(e.target.value)}
                    />
                    <CardSelector
                      name="select"
                      value="parent"
                      view="icon"
                      label="Parent"
                      iconSize="30px"
                      size="166px"
                      icon={<i className="saf-family" />}
                      onChange={(e) => setUserType(e.target.value)}
                    />
                  </Box>
                ) : (
                  <Box style={{ display: 'flex', justifyContent: 'center' }} pad="30px">
                    <CardSelector
                      name="select"
                      value="staff"
                      view="icon"
                      label="Staff"
                      iconSize={window.screen.width <= 660 ? '30px' : '50px'}
                      size={window.screen.width <= 660 ? '120px' : '166px'}
                      icon={<i className="saf-staff" />}
                      onChange={(e) => setUserType(e.target.value)}
                    />
                    <CardSelector
                      name="select"
                      value="parent"
                      view="icon"
                      label="Parent"
                      iconSize={window.screen.width <= 660 ? '30px' : '50px'}
                      size={window.screen.width <= 660 ? '120px' : '166px'}
                      icon={<i className="saf-family" />}
                      onChange={(e) => setUserType(e.target.value)}
                    />
                  </Box>
                );
              }}
            </Media>
            <Spacer space="30px" />
            <Box align="center" margin="0 0 50px 0">
              <Button
                pale
                spaceRight
                onClick={() => {
                  logOut();
                  setUserType('');
                  goHome();
                }}
                height={46}
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryGrey}
                iconLeft={<i className="flexibull-angle-left" />}
              >
                {' '}
                Go Home
              </Button>
              <Button
                onClick={() => {
                  onProceed();
                }}
                disabled={userType === ''}
                height={46}
                iconRight={<i className="flexibull-angle-right" />}
              >
                Proceed
              </Button>
            </Box>
          </Box>
        ) : null}
      </Box>
    </Layout>
  );
};

export default SwitchAuth;
