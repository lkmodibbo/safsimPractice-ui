import { Avatar, Box, DropDown, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import Logo from 'assets/logo-grey.svg';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import useTagManager from 'general-hooks/useTagManager';
import localforage from 'localforage';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearPrivileges } from 'redux/privileges/actions';
import {
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';
import { logoutUser, setLoginResponses, setUserLogout } from 'redux/users/actions';
import { selectAccessToken, selectCurrentUser, selectIsLoggedIn } from 'redux/users/selectors';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import AuthRedirect from 'components/RouteHelpers/AuthRedirect';
import { SubscriptionCheckRedirection } from 'pages/plans/HigherPlanRequired';
import { NPS_ID } from 'utils/constants';
import Configurations from './tabs/configurations';
import Dashboard from './tabs/dashboard-tab';

const Header = styled(Box)`
  width: 100%;
  height: 80px;
  border-bottom: 1px solid ${Theme.PrimaryBorderColor};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${(props) => props.padding};
`;

const DirectorDashboard = () => {
  const dispatch = useDispatch();
  const history = useNavigate();
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const accessToken = useSelector(selectAccessToken);
  const isDirector = useSelector(select_school_director);
  const auth = useMemo(
    () => !!(isLoggedIn && accessToken) && isDirector,
    [isLoggedIn, accessToken, isDirector],
  );
  const { currentTerm } = useCurrentTermGet();
  const { schoolInfo, loadingSchoolInfo } = useSchoolInfoGet();
  const info = schoolInfo?.basic_school_information_dto;
  const isSuperAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);
  const currentUser = useSelector(selectCurrentUser);

  const logout = () => {
    dispatch(clearPrivileges());
    dispatch(logoutUser());
    dispatch(setLoginResponses(undefined));
    dispatch(setUserLogout(true));
    localforage.setItem('refresh_token', '');
    localforage.setItem('access_token', '');
  };

  const headerPadding = useBreakpointValue({ base: '0px 30px', md: '0 180px' });
  const bodyPadding = useBreakpointValue({ base: '50px 30px 50px', md: '50px 180px 180px' });

  const { VisibleFeedbackModal } = PosthogFeedbackWidget({
    id: NPS_ID,
    type: 'NPS',
    time_ms: 5000,
    question: 'How likely are you to recommend SAFSIMS to other schools?',
  });

  const { submitPushEvent } = useTagManager();

  useEffect(() => {
    if (auth && currentUser?.id && info?.school_id) {
      submitPushEvent('directorDashboardView', 'DIRECTOR');
    }
  }, [auth, currentUser, info, submitPushEvent]);

  return !auth ? (
    <AuthRedirect />
  ) : (
    <Box background={Theme.PrimaryFade}>
      <SubscriptionCheckRedirection />
      <Header padding={headerPadding}>
        <Box display="flex" style={{ alignItems: 'center' }}>
          <Avatar
            src={info?.logo || ''}
            round
            size={headerPadding === '0px 30px' ? '30px' : '45px'}
            name={info?.school_name || ''}
          />
          <Box margin="0 0 0 10px">
            <Text block size="16px">
              {' '}
              {info?.school_name}{' '}
            </Text>
            <Text color={Theme.PrimaryGrey}>{info?.motto}</Text>
          </Box>
        </Box>
        <Box>
          <Box display="flex" style={{ alignItems: 'center' }}>
            {headerPadding === '0px 30px' ? null : (
              <Box margin="0 15px">
                <Text color={Theme.PrimaryFontColor} title="session/term information">
                  <i className="saf-calendar-1" />
                  {currentTerm?.school_term_definition?.name} / {currentTerm?.session?.name}
                </Text>
              </Box>
            )}
            <Box>
              <DropDown
                style={{ zIndex: 10, textAlign: 'left' }}
                label={
                  <Box pad="0 10px" display="flex" style={{ alignItems: 'center' }}>
                    <Box margin="0 10px 0 0">
                      <Avatar
                        name={`${currentUser.first_name} ${currentUser.surname}` || ''}
                        margin="0 10px"
                        size="30px"
                        round
                        status="online"
                      />
                    </Box>
                    {headerPadding === '0px 30px' ? null : (
                      <Box margin="0 0 0 -10px">
                        <Text
                          style={{ cursor: 'pointer' }}
                        >{`${currentUser.first_name} ${currentUser.surname}`}</Text>
                      </Box>
                    )}
                  </Box>
                }
                menuAlign="bottom right"
                trigger="click"
                width="150px"
              >
                {isSuperAdmin || schoolAdmin ? (
                  <li
                    key="name"
                    style={{
                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                    }}
                    onClick={() => {
                      history('/user-profile');
                    }}
                  >
                    <Text block size="12px" style={{ padding: '3px 0' }}>
                      <i className="saf-repeat" style={{ marginRight: '10px' }} />
                      Switch to Admin View
                    </Text>
                  </li>
                ) : (
                  <></>
                )}
                <li key="buttom" onClick={() => logout()}>
                  <Text block color={Theme.PrimaryRed} style={{ padding: '3px 0' }}>
                    <i className="saf-logout" style={{ marginRight: '10px' }} />
                    Logout
                  </Text>
                </li>
              </DropDown>
            </Box>
          </Box>
        </Box>
      </Header>

      <Box width="100%" pad={bodyPadding}>
        <Tabs padContent="35px 0 0 0" bgColor={Theme.PrimaryFade}>
          <Box label="Dashboard" persist={false}>
            <Dashboard />
          </Box>
          <Box label="Configurations" persist={false}>
            <Configurations />
          </Box>
          {/* <Box label="Pricing  & Subscription"></Box> */}
        </Tabs>

        <Box align="center" margin="40px 0 0">
          <img src={Logo} />
          <Spacer space={10} />
          <Text block color={Theme.PrimaryGrey}>
            {' '}
            Powered by <b>SAFSIMS</b>{' '}
          </Text>
          <Spacer space={10} />
          <p id="dashboard_footer">
            <Text block color={Theme.PrimaryGrey}>
              {' '}
              Making learning and school administration easy.{' '}
            </Text>
          </p>
          <VisibleFeedbackModal />
        </Box>
      </Box>
    </Box>
  );
};

export default DirectorDashboard;
