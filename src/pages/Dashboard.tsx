import {
  Avatar,
  Box,
  Button,
  DropDown,
  Grid,
  Layout,
  SideBarToogle,
  SideLink,
  Text,
} from '@flexisaf/flexibull2';
import OutstandingIcon from 'assets/outstanding-1.svg';
import Logo from 'assets/safsims.svg';
import StickerPurple from 'assets/sticker-purple.svg';
import BottomNav from 'components/bottomNav';
import { Theme, setSiteTheme } from 'config/theme';
import { lighten } from 'polished';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useIdleTimer } from 'react-idle-timer';
import Media from 'react-media';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom';
import { fetchCountriesStart } from 'redux/global-store/actions';
import { createStructuredSelector } from 'reselect';
import styled, { css } from 'styled-components';
// import BottomSheetLink from './legal-terms/slideUpLink';
import FeatureHidden from './plans/modal/featureHidden';

import PermissionChecker from 'components/permissionChecker';
import {
  selectCollaboratorActive,
  selectCurrentSession,
  selectCurrentSubscriptionLoading,
  selectCurrentTermDescription,
  selectCurrentTermLoading,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import { clearPrivileges, confirmUserPrivileges } from 'redux/privileges/actions';
import {
  select_ns_email_view,
  select_ns_sms_view,
  select_safsims_arm_view,
  select_safsims_broadsheet_view,
  select_safsims_classes_view,
  select_safsims_classlevel_view,
  select_safsims_fees_view,
  select_safsims_parent_view,
  select_safsims_roles_create,
  select_safsims_roles_delete,
  select_safsims_roles_edit,
  select_safsims_roles_view,
  select_safsims_settings_academic,
  select_safsims_settings_fees,
  select_safsims_settings_general,
  select_safsims_staff_edit,
  select_safsims_student_profile_view,
  select_safsims_users_create,
  select_safsims_users_delete,
  select_safsims_users_edit,
  select_safsims_users_view,
  select_safsims_view_parent_profile,
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';

import FreshWorksWidget from 'components/FreshworksWidget';
import { BannerAlert } from 'components/alert';
import HalfwayModal from 'components/onboarding/modals/HalfwayModal';
import FinishOnboardingModal from 'components/onboarding/modals/finishOnboardingModal';
import StatusIndicator from 'components/statusIndicator';
import localforage from 'localforage';
import { Detector } from 'react-detect-offline';
import { fetchLevelsAssessmentsStart } from 'redux/assessment/actions';
import { fetchSchoolFeesConfigStart, getCurrentTermStart } from 'redux/configuration/actions';
import { selectSiteConfig } from 'redux/global-store/selectors';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { fetchAppModulesStart } from 'redux/plans/actions';
import { selectModules } from 'redux/plans/selectors';
import {
  SetRun,
  handleShowWizard,
  handleUserTypeModal,
  logoutUser,
  setAccessToken,
  setCurrentStaffSubjects,
  setCurrentUserDetails,
  setDoneSteps,
  setGetStarted,
  setLoginResponses,
  setOnboarded,
  setUserLogout,
  switchUserType,
  userDetailsFetchStart,
} from 'redux/users/actions';
import {
  selectActiveUserType,
  selectCurrentStaffClassView,
  selectCurrentStaffEvaluatorRoles,
  selectCurrentStaffSubCollaborators,
  selectCurrentStaffSubjects,
  selectCurrentStaffSupervisor,
  selectCurrentUser,
  selectDoneSteps,
  selectFormTeacherClasses,
  selectGetStarted,
  selectIsLoggedIn,
  selectOnboarded,
  selectShowHowToTour,
  selectShowWelcomeTour,
  selectShowWizard,
  selectUserTypes,
  selectView,
} from 'redux/users/selectors';
import { Loadable } from 'utils/ComponentLoader';
import { useOnboarding } from '../components/onboarding/hooks/useOnboarding';
import Onboarding from './onboarding/index';

// import ModalBanner from 'components/BannerCard/modalBanner';
import usePermissions from 'general-hooks/usePermissions';
import useSchoolSwitch from 'general-hooks/useSchoolSwitch';
import useSchoolType from 'general-hooks/useSchoolType';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { PRIVILEGES } from 'utils/privileges';
import SchoolSwitchModal from './SchoolSwitchModal';
import { SubscriptionCheckRedirection } from './plans/HigherPlanRequired';

const IdleModal = Loadable(() => import('./IdleModal'), 'IdleModal');

const StyledFragment = styled.div`
  @media print {
    display: none;
  }
`;

export const ListItem = styled.li`
  margin: 0 0 15px -20px;
  list-style-type: none;
  position: relative;
  font-size: ${(props) => (props.fontSize ? props.fontSize : '12px')};
  &::before {
    ${(props) =>
      props.status === 'pending' &&
      css`
        content: '';
        /* position: absolute; */
        display: inline-block;
        margin: -5px 10px -5px 0;
        width: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
        height: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
        border: 2px solid ${Theme.PrimaryBorderColor};
        border-radius: 3px;
      `}

    ${(props) =>
      props.status === 'done' &&
      css`
        /* content: '✓'; */
        content: '✓';
        /* position: absolute; */
        display: inline-block;
        margin: -5px 10px -5px 0;
        font-size: 16px;
        color: ${Theme.PrimaryGreen};
      `};

    ${(props) =>
      props.status === 'current' &&
      css`
        content: '◉';
        /* position: absolute; */
        border-radius: 100%;
        display: inline-block;
        margin: -5px 10px -5px 0;
        font-size: 16px;
        color: ${Theme.PrimaryColor};
        /* width: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
                height: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
                border: 1px solid ${Theme.PrimaryColor}; */
      `}
  }
`;

const LoadingBar = ({ value, height = '6px', color = '#3f51b5' }) => {
  return (
    <div
      style={{
        width: '100%',
        backgroundColor: '#FFF',
        borderRadius: '4px',
        overflow: 'hidden',
        height,
      }}
    >
      <div
        style={{
          width: `${value}%`,
          height: '100%',
          backgroundColor: color,
          transition: 'width 0.6s ease-in-out',
        }}
      />
    </div>
  );
};

const SplashScreen = () => {
  const [value, setValue] = useState(10);

  useEffect(() => {
    const updates = [
      { value: 30, delay: 600 },
      { value: 55, delay: 600 },
      { value: 70, delay: 1000 },
      { value: 95, delay: 1000 },
    ];

    let totalDelay = 0;

    updates.forEach(({ value, delay }) => {
      totalDelay += delay;
      setTimeout(() => setValue(value), totalDelay);
    });

    return () => updates.forEach(({ delay }) => clearTimeout(delay));
  }, []);

  return (
    <Box style={{ minHeight: '100vh', display: 'flex', textAlign: 'center' }}>
      <Box margin="auto">
        <img src={Logo} height="50px" style={{ marginBottom: '30px' }} />
        <br />
        <LoadingBar height="6px" value={value} color={Theme.PrimaryColor} />
      </Box>
    </Box>
  );
};

const TopNavComponent = ({
  activeUserType,
  userTypes,
  logout,
  setOpenSchoolSwitchModal,
  schoolList,
}) => {
  const history = useNavigate();
  const dispatch = useDispatch();

  const currentUser = useSelector(selectCurrentUser);
  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);
  const isDirector = useSelector(select_school_director);

  const currentTermName = useSelector(selectCurrentTermDescription);
  const currentSession = useSelector(selectCurrentSession);

  const { isSubscriptionUser, subscriptionDetail, initResponse } = useSubscriptionDetail();

  //  ###### S T A R T   :   U S E R   A C C O U N T   T Y P E
  const [otherType, setOtherType] = useState<any>({});

  const handleOtherType = () => {
    if (userTypes.length > 1) {
      const type2 = userTypes.find(({ user_type }) => user_type !== activeUserType);
      setOtherType(type2);
    }
  };

  useEffect(() => {
    handleOtherType();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUserType]);

  const changeUserType = () => {
    dispatch(switchUserType(otherType));
    if (
      (currentUser.user_type === 'staff' || currentUser.user_type === 'parent') &&
      (!schoolAdmin || !superAdmin)
    ) {
      history('/user-profile');
    } else {
      history('/dashboard');
    }
  };
  //  ###### S T A R T   :   U S E R   A C C O U N T   T Y P E

  return (
    <StyledFragment>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return (
            <Grid
              default={
                matches
                  ? 'max-content'
                  : 'max-content max-content max-content max-content max-content'
              }
              // align="right"
            >
              {!matches &&
              currentUser?.user_type !== 'parent' &&
              isSubscriptionUser &&
              !(initResponse?.balance === 0) &&
              subscriptionDetail?.trialDiff > -1 &&
              subscriptionDetail?.isSubscriptionTrial ? (
                <Box
                  round
                  margin="auto 0"
                  background={lighten(0.4, '#6A51B2')}
                  pad="0 10px"
                  height="50px"
                  display="flex"
                  style={{ alignItems: 'center' }}
                >
                  <img src={StickerPurple} height={25} width={25} style={{ marginRight: '8px' }} />
                  <Box>
                    <Text
                      block
                      size={Theme.Paragraph}
                      color="#6A51B2"
                      style={{ fontWeight: '700', marginRight: '10px' }}
                    >
                      {' '}
                      Free trial{' '}
                    </Text>
                    <Text size={Theme.Small} style={{ fontWeight: '500' }}>
                      {subscriptionDetail?.trialDiff} days remaining
                    </Text>
                  </Box>
                </Box>
              ) : null}

              {!matches &&
              currentUser?.user_type !== 'parent' &&
              isSubscriptionUser &&
              !(initResponse?.balance === 0) &&
              subscriptionDetail?.graceDiff > -1 &&
              subscriptionDetail?.isSubscriptionGrace ? (
                <Box
                  round
                  margin="auto 0"
                  background={lighten(0.4, '#6A51B2')}
                  pad="0 10px"
                  height="50px"
                  display="flex"
                  style={{ alignItems: 'center' }}
                >
                  <img src={StickerPurple} height={25} width={25} style={{ marginRight: '8px' }} />
                  <Box>
                    <Text
                      block
                      size={Theme.Paragraph}
                      color="#6A51B2"
                      style={{ fontWeight: '700', marginRight: '10px' }}
                    >
                      {' '}
                      Grace Period{' '}
                    </Text>
                    <Text size={Theme.Small} style={{ fontWeight: '500' }}>
                      {subscriptionDetail?.graceDiff} days remaining
                    </Text>
                  </Box>
                </Box>
              ) : null}

              {!matches &&
              currentUser?.user_type !== 'parent' &&
              isSubscriptionUser &&
              !subscriptionDetail?.isSubscriptionActive ? (
                <Box
                  round
                  margin="auto 0"
                  background={lighten(0.4, Theme.PrimaryRed)}
                  pad="0 10px"
                  height="50px"
                  display="flex"
                  style={{ alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => history('/expired-plan')}
                >
                  <img
                    src={OutstandingIcon}
                    height={25}
                    width={25}
                    style={{ marginRight: '8px' }}
                  />
                  <Box>
                    <Text
                      block
                      size={Theme.Paragraph}
                      color={Theme.PrimaryRed}
                      style={{ fontWeight: '700', marginRight: '10px' }}
                    >
                      Subscription Expired
                    </Text>
                    <Text size={Theme.Small} style={{ fontWeight: '500' }}>
                      Make Payment
                    </Text>
                  </Box>
                </Box>
              ) : null}

              {!matches && (
                <Box
                  margin="auto 0"
                  pad="0 10px"
                  height="80px"
                  display="flex"
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text color={Theme.PrimaryFontColor} title="session/term information">
                    <i className="saf-calendar-1" />
                    {currentTermName === '' ? (
                      ' Current Term not set'
                    ) : (
                      <>
                        {' '}
                        {currentTermName} / {currentSession}{' '}
                      </>
                    )}
                  </Text>
                </Box>
              )}

              <Box
                margin={matches ? '0 20px 0 0' : 'auto 18px auto 0'}
                align={matches ? 'right' : 'unset'}
              >
                <Box display="flex" style={{ alignItems: 'center', cursor: 'pointer' }}>
                  <DropDown
                    id="dropbtn"
                    style={{ zIndex: 10, textAlign: 'left' }}
                    title={currentUser && currentUser.first_name + currentUser.surname}
                    label={
                      <Box pad="0 10px" display="flex" style={{ alignItems: 'center' }}>
                        <Box margin="0 10px 0 0 ">
                          <Detector
                            render={({ online }) => {
                              return (
                                <>
                                  <Avatar
                                    src={currentUser ? currentUser.profile_pic : ''}
                                    name={
                                      (currentUser &&
                                        currentUser.first_name + currentUser.surname) ||
                                      ''
                                    }
                                    margin="0 10px"
                                    size="30px"
                                    status={online ? 'online' : 'offline'}
                                    round
                                  />
                                </>
                              );
                            }}
                          />
                        </Box>
                        <Box margin="0 0 0 -10px">
                          <Text block>
                            {currentUser && currentUser.first_name}{' '}
                            {currentUser && currentUser.surname}
                          </Text>
                          <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                            {currentUser.email}
                          </Text>
                        </Box>
                        <Box margin="0 0 0 15px">
                          <span
                            className="saf-arrow-down-1"
                            style={{
                              height: '25px',
                              width: '25px',
                              borderRadius: Theme.SecondaryRadius,
                              background: Theme.PrimaryBorderColor,
                              fontSize: Theme.Small,
                              fontWeight: '700',
                              color: Theme.PrimaryFontColor,
                              padding: '3px 2px',
                            }}
                          />
                        </Box>
                      </Box>
                    }
                    menuAlign="bottom right"
                    trigger="click"
                    width="150px"
                  >
                    {userTypes.length > 1 ? (
                      <li
                        key="name"
                        style={{
                          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                        }}
                        onClick={changeUserType}
                      >
                        <Text block size="12px" style={{ padding: '3px 0' }}>
                          <i className="saf-repeat" style={{ marginRight: '10px' }} />
                          Switch to {otherType.user_type}
                        </Text>
                      </li>
                    ) : (
                      <li style={{ minHeight: '0', padding: '0' }}></li>
                    )}

                    {isDirector ? (
                      <li
                        key="name"
                        style={{
                          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                        }}
                        onClick={() => {
                          history('/director-dashboard');
                        }}
                      >
                        <Text block size="12px" style={{ padding: '3px 0' }}>
                          <i className="saf-repeat" style={{ marginRight: '10px' }} />
                          Switch to Director View
                        </Text>
                      </li>
                    ) : (
                      <Box style={{ display: 'none' }}></Box>
                    )}
                    <li>
                      <Detector
                        render={({ online }) => {
                          return (
                            <StatusIndicator
                              label={!online ? 'offline' : 'online'}
                              color={!online ? Theme.PrimaryRed : Theme.PrimaryGreen}
                            />
                          );
                        }}
                      />
                    </li>
                    <li key="text">
                      <Text block style={{ padding: '3px 0' }}>
                        <i className="saf-direct-notification" style={{ marginRight: '10px' }} />
                        Notifications
                      </Text>
                    </li>
                    <li key="text" onClick={() => history(`/user-profile`)}>
                      <Text block style={{ padding: '3px 0' }}>
                        <i className="saf-frame-1" style={{ marginRight: '10px' }} />
                        Profile
                      </Text>
                    </li>

                    {schoolList?.length > 1 ? (
                      <li key="text" onClick={() => setOpenSchoolSwitchModal(true)}>
                        <Text block style={{ padding: '3px 0' }}>
                          <i className="saf-courthouse" style={{ marginRight: '10px' }} />
                          Switch School
                        </Text>
                      </li>
                    ) : (
                      <li style={{ minHeight: '0', padding: '0', display: 'none' }}></li>
                    )}

                    {isSubscriptionUser && (schoolAdmin || superAdmin || isDirector) ? (
                      <li onClick={() => history('/subscription')}>
                        <Text>
                          <i className="saf-receipt-2" style={{ marginRight: '10px' }} />
                          Subscription
                        </Text>
                      </li>
                    ) : (
                      <li style={{ minHeight: '0', padding: '0', display: 'none' }}></li>
                    )}
                    <li
                      key="buttom"
                      onClick={() => {
                        setUserLogout(true);
                        logout();
                      }}
                    >
                      <Text block color={Theme.PrimaryRed} style={{ padding: '3px 0' }}>
                        <i className="saf-logout" style={{ marginRight: '10px' }} />
                        Logout
                      </Text>
                    </li>
                  </DropDown>
                </Box>
              </Box>
            </Grid>
          );
        }}
      </Media>
    </StyledFragment>
  );
};

function Dashboard({
  fetchCountries,
  currentUser,
  getcurrentTerm,
  activeUserType,
  resetLoginResponse,
  logoutUser,
  setUserLogout,
  switchUserType,
  classesView,
  currentStaffClassView,
  onboarded,
  currentStaffSubjects,
  handleUserTypeModal,
  setCurrentStaffSubjects,
  userTypes,
  schoolInformation,
  resetPrivileges,
  modules,
  fetchAppModules,
  fetchSchoolFeesConfig,
  currentSubscriptionLoading,
  currentTermLoading,
}) {
  const siteUserType = activeUserType;
  const history = useNavigate();
  const dispatch = useDispatch();
  const { isAcademicProfileActive, isScoreAssessment, isCollaborator, isProjection } =
    useSchoolType();

  if (schoolInformation?.basic_school_information_dto?.color) {
    setSiteTheme(schoolInformation?.basic_school_information_dto?.color);
  }

  // ######   S T A R T  :  S U B S C R I P T I O N     L O G I C
  const { subscriptionDetail, isSubscriptionUser, initResponse } = useSubscriptionDetail();
  // ######   E N D  :  S U B S C R I P T I O N     L O G I C

  const selectedModules = modules?.modules
    ?.filter((item) => item.selected === true)
    .map((item) => item.name);

  const academics = selectedModules?.find((item) => item === 'ACADEMICS');
  const fees = selectedModules?.find((item) => item === 'FEES_MANAGEMENT');

  const { checkOnboardingStatus, incompleteRequiredSteps } = useOnboarding();
  const isHalfwayModalOpen = useAppSelector((state) => state.users.isHalfwayModalOpen);
  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);
  const subCollaborators = useSelector(selectCurrentStaffSubCollaborators);
  const evaluator = useSelector(selectCurrentStaffEvaluatorRoles);
  const onboardCheck = superAdmin | schoolAdmin ? onboarded : true;
  const isDirector = useSelector(select_school_director);
  const supervisor = useSelector(selectCurrentStaffSupervisor);
  const formTeacherClasses = useSelector(selectFormTeacherClasses);
  const isSupervisor = supervisor?.length > 0;
  const isFormTeacher = formTeacherClasses?.length > 0;
  const isSubjecctTeacher = currentStaffClassView?.find((x) => x?.subjects?.length > 0)?.class_level
    ? true
    : false;
  const isSubCollaboratorAdmin = subCollaborators?.length > 0;
  const isEvaluator = evaluator?.length > 0;
  const isCollaborators_Active = useSelector(selectCollaboratorActive);
  const isProjectionActive = schoolInformation?.basic_school_information_dto?.uses_projection;

  // ###### S T A R T  :   P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const staffView_P = useMemo(
    () =>
      checkPermission([
        PRIVILEGES.STAFF_PROFILE_VIEW1,
        PRIVILEGES.STAFF_PROFILE_VIEW2,
        PRIVILEGES.STAFF_VIEW,
      ]),
    [checkPermission],
  );

  const studentView_P = useMemo(() => checkPermission(PRIVILEGES.STUDENT_VIEW), [checkPermission]);

  const parentView_P = useMemo(
    () => checkPermission([PRIVILEGES.PARENT_VIEW, PRIVILEGES.PARENT_VIEW_PROFILE]),
    [checkPermission],
  );

  const expenseView_P = useMemo(() => checkPermission(PRIVILEGES.EXPENSES_VIEW), [checkPermission]);
  const inventoryView_P = useMemo(
    () => checkPermission(PRIVILEGES.INVENTORY_VIEW),
    [checkPermission],
  );
  const dasboardView_P = useMemo(
    () =>
      checkPermission([
        PRIVILEGES.DASHBOARD_SUMMARY,
        PRIVILEGES.DASHBOARD_PERFORMANCE,
        PRIVILEGES.DASHBOARD_ATTENDANCE,
      ]),
    [checkPermission],
  );
  const studentFeesView_P = useMemo(
    () =>
      checkPermission([
        PRIVILEGES.STUDENT_INVOICE_VIEW2,
        PRIVILEGES.STUDENT_INVOICE_VIEW,
        PRIVILEGES.DASHBOARD_FEES,
        PRIVILEGES.FEES_TRANSACTION_LOG_VIEW,
        PRIVILEGES.FEES_VIEW,
      ]),
    [checkPermission],
  );
  const broadsheetView_P = useMemo(
    () => checkPermission([PRIVILEGES.BROADSHEET_VIEW]),
    [checkPermission],
  );

  const messagesView_P = useMemo(
    () => checkPermission([PRIVILEGES.MESSAGE_NOTIFICATION_CREATE]),
    [checkPermission],
  );

  const configurationView_P = useMemo(
    () =>
      checkPermission([
        PRIVILEGES.MANAGE_SETTINGS,
        PRIVILEGES.CONFIG_PERFORMANCE,
        PRIVILEGES.FEES_SETTINGS,
        PRIVILEGES.INVOICE_TEMPLATE_VIEW,
        PRIVILEGES.INVOICE_TEMPLATE_VIEW2,
        PRIVILEGES.INVOICE_TEMPLATE_VIEW3,
        PRIVILEGES.CLASS_LEVEL_VIEW,
        PRIVILEGES.SUBJECT_CONFIG_VIEW,
        PRIVILEGES.SUBJECT_GROUP_CONFIG_VIEW,
        PRIVILEGES.CALENDAR_VIEW,
        PRIVILEGES.ID_SETUP,
        PRIVILEGES.ID_DISTRIBUTION,
        PRIVILEGES.CONFIG_SMS,
        PRIVILEGES.INVENTORY_CATEGORY_VIEW,
        PRIVILEGES.INVENTORY_ITEM_VIEW,
        PRIVILEGES.EXPENSE_CATEGORY_VIEW,
        PRIVILEGES.ASSET_CATEGORY_VIEW,
        PRIVILEGES.EXPENSE_ITEM_VIEW,
      ]),
    [checkPermission],
  );
  // ###### E N D  :   P E R M I S S I O N

  useEffect(() => {
    if (incompleteRequiredSteps?.length < 1) {
      dispatch(setOnboarded(true));
    }
    if (!onboardCheck && incompleteRequiredSteps?.length) {
      checkOnboardingStatus({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardCheck]);

  const menuItems = [
    {
      name: 'dashboard',
      icon: 'saf-status-up',
      label: 'Dashboard',
      navlink: '/dashboard',
      privilege: siteUserType === 'staff' && dasboardView_P && onboardCheck,
    },
    {
      name: 'staff-management',
      icon: 'saf-presention-chart',
      label: 'Staff',
      navlink: '/staff-management',
      privilege: staffView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'student-management',
      icon: 'saf-teacher',
      label: 'Student',
      navlink: '/student-management',
      privilege: studentView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'parent-management',
      icon: 'saf-profile-circle',
      label: 'Parent',
      navlink: '/parent-management',
      privilege: parentView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'account-officer',
      icon: 'saf-discount-shape',
      label: 'Fees',
      navlink: '/fees',
      privilege: studentFeesView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'parent-school-fees',
      icon: 'saf-receipt-item',
      label: 'School Fees',
      navlink: '/school-fees',
      privilege: siteUserType === 'parent',
    },
    {
      name: 'parent-student-result',
      icon: 'saf-medal',
      label: 'Results',
      navlink: '/student-result',
      privilege: siteUserType === 'parent' && isScoreAssessment,
    },
    {
      name: 'parent-student-result',
      icon: 'saf-medal',
      label: 'Progress Report',
      navlink: '/projection-result',
      privilege: siteUserType === 'parent' && isProjectionActive,
    },
    {
      name: 'parent-student-result',
      icon: 'saf-note-2',
      label: 'Performance Results',
      navlink: '/performance-result',
      privilege: siteUserType === 'parent' && (isProjectionActive || isAcademicProfileActive),
    },
    {
      name: 'parent-student-attendance',
      icon: 'saf-calendar-tick',
      label: 'Attendance',
      navlink: '/student-attendance',
      privilege: siteUserType === 'parent',
    },
    {
      name: 'classes',
      icon: 'saf-grid-2',
      label: 'Classes',
      navlink: '/classes',
      privilege:
        (classesView || currentStaffClassView?.length || isSupervisor || isEvaluator) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'broadsheet',
      icon: 'saf-clipboard-text',
      label: 'Broadsheet',
      navlink: '/broadsheet',
      privilege:
        isScoreAssessment &&
        academics &&
        (broadsheetView_P || isSupervisor || isFormTeacher) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'PerformanceReport',
      icon: 'saf-clipboard-text',
      label: 'Performance Report',
      navlink: '/performance-report',
      privilege:
        (isProjectionActive || isAcademicProfileActive) &&
        academics &&
        (broadsheetView_P || isSupervisor || isFormTeacher) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'cbt',
      icon: 'saf-monitor',
      label: 'CBT',
      navlink: '/cbt',
      privilege:
        isScoreAssessment &&
        ((academics && broadsheetView_P) || isSubjecctTeacher) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'lessonplan',
      icon: 'saf-size',
      label: 'Lesson Plan',
      navlink: '/lesson-plan',
      privilege:
        isScoreAssessment &&
        (classesView || currentStaffClassView?.length) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'examiner',
      icon: 'saf-layer',
      label: 'Exam',
      navlink: '/examiner',
      privilege: isProjection && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'parent-transaction-history',
      icon: 'saf-layer',
      label: 'Payment History',
      navlink: '/transaction-history',
      privilege: siteUserType === 'parent',
    },
    {
      name: 'parent-invoice-history',
      icon: 'saf-stickynote',
      label: 'Invoice History',
      navlink: '/invoice-history',
      privilege: siteUserType === 'parent',
    },
    {
      name: 'parent-collectibles',
      icon: 'saf-bag-tick',
      label: 'Collectibles',
      navlink: '/child-collectibles',
      privilege: siteUserType === 'parent',
    },
    {
      name: 'messaging-centre',
      icon: 'saf-direct-notification',
      label: 'Messaging',
      navlink: '/other-configs',
      privilege:
        (superAdmin || schoolAdmin) && messagesView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'timetable',
      icon: 'saf-calendar',
      label: 'Time Table',
      navlink: '/time-table',
      privilege:
        (superAdmin || schoolAdmin || currentStaffSubjects.length) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'timetable',
      icon: 'saf-calendar',
      label: 'Class Timetable',
      navlink: '/child-time-table',
      privilege: siteUserType === 'parent',
    },
    {
      name: 'assessment format',
      icon: 'saf-hierarchy',
      label: 'Assessment Format',
      navlink: '/my-assessment-format',
      privilege:
        isScoreAssessment &&
        (superAdmin || superAdmin || currentStaffSubjects.length) &&
        siteUserType === 'staff' &&
        onboardCheck,
    },
    {
      name: 'collaborators',
      icon: 'saf-share',
      label: 'Collaborators',
      navlink: '/collaborators',
      privilege:
        (superAdmin || schoolAdmin || isSubCollaboratorAdmin) &&
        isCollaborator &&
        siteUserType === 'staff' &&
        onboardCheck &&
        isCollaborators_Active,
    },
    {
      name: 'expenses',
      icon: 'saf-scroll-1',
      label: 'Expenses',
      navlink: '/expenses',
      privilege: expenseView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'inventory',
      icon: 'saf-list-done',
      label: 'Inventory',
      navlink: '/inventory-management',
      privilege: inventoryView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'payroll',
      icon: 'saf-receipt-item',
      label: 'Payroll',
      navlink: '/payroll',
      privilege: (superAdmin || schoolAdmin) && siteUserType === 'staff' && onboardCheck,
    },
  ].filter(({ privilege }) => privilege === true);
  const BottomNavItems = [
    {
      name: 'dashboard',
      icon: 'saf-status-up',
      label: 'Dashboard',
      link: '/teacher-dashboard',
      privilege:
        staffView_P && siteUserType === 'staff' && (superAdmin || schoolAdmin) && onboardCheck,
    },
    {
      name: 'staff-management',
      icon: 'saf-presention-chart',
      label: 'Staffsss',
      link: '/staff-management',
      privilege: staffView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'student-management',
      icon: 'saf-teacher',
      label: 'Student',
      link: '/student-management',
      privilege: studentView_P && siteUserType === 'staff' && onboardCheck,
    },
    {
      name: 'parent-management',
      icon: 'saf-profile-circle',
      label: 'Parent',
      link: '/parent-management',
      privilege: parentView_P && siteUserType === 'staff' && onboardCheck,
    },
  ].filter(({ privilege }) => privilege === true);

  const navItems = [
    {
      name: 'home',
      label: 'Home',
      link: '/parent-mobile-dashboard',
      icon: 'saf-grid-3',
    },
    {
      name: 'fees',
      label: 'Fees',
      link: '/school-fees',
      icon: 'saf-receipt-item',
    },
    {
      name: 'resulk',
      label: 'Result',
      link: '/student-result',
      icon: 'saf-medal',
    },
  ];

  const typeCheck = () => {
    if (!activeUserType) {
      const user = userTypes[0];
      switchUserType(user);
    }
  };

  useEffect(() => {
    handleUserTypeModal(false);
    typeCheck();
    fetchCountries();
    getcurrentTerm();
    fetchAppModules();
    fetchSchoolFeesConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [idleModal, setIdleModal] = useState(false);

  const timerRef: any = useRef(null);

  const handleOnIdle = (event) => {
    if (siteUserType === 'staff') {
      setIdleModal(true);
      timerRef.current = setTimeout(logout, 1000 * 60 * 15);
    }
  };

  const logout = () => {
    resetPrivileges();
    resetLoginResponse();
    logoutUser();
    setCurrentStaffSubjects([]);
    localforage.setItem('refresh_token', '');
    localforage.setItem('access_token', '');
    clearTimeout(timerRef.current);
  };

  const resume = () => {
    setIdleModal(false);
    clearTimeout(timerRef.current);
  };

  const {} = useIdleTimer({
    timeout: 1000 * 60 * 7,
    onIdle: handleOnIdle,
    debounce: 500,
  });

  // ######   S T A R T  :  S W I T C H    S C H O O L    L O G I C
  const { fetchUsersSchools, schoolList } = useSchoolSwitch();
  const [openSchoolSwitchModal, setOpenSchoolSwitchModal] = useState(false);

  // useEffect(() => { // TODO : Update after API makes the response more efficient
  //   if (currentUser?.email) {
  //     fetchUsersSchools({ username: currentUser?.email });
  //   }
  // }, [currentUser?.email, fetchUsersSchools]);
  // ######   E N D  :  S W I T C H    S C H O O L    L O G I C

  if (currentSubscriptionLoading || currentTermLoading) {
    return <SplashScreen />;
  }

  return (
    <>
      {isSubscriptionUser &&
        (initResponse?.balance || 0) > 0 &&
        subscriptionDetail?.showWarning &&
        (superAdmin || schoolAdmin) && (
          <BannerAlert
            icon="saf-info-circle"
            title={subscriptionDetail?.subscriptionMessage}
            message={
              <Box display="flex" style={{ alignItems: 'center' }}>
                <Text style={{ marginRight: '10px' }}>
                  Please ensure to pay for a new subscription plan.{' '}
                </Text>
                <Button
                  color={Theme.PrimaryWhite}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={() => history('/subscription')}
                >
                  {' '}
                  <Text size={'14px'}>Subscribe now</Text>{' '}
                </Button>
              </Box>
            }
            bgColor={Theme.PrimaryBlue}
          />
        )}

      <Layout
        theme={Theme}
        withSideNav
        withTopNav
        sideNavOpenWidth="240px"
        sideNavCloseWidth="80px"
        collapseIcon="saf-sidebar-left"
        expandIcon="saf-sidebar-right"
        topNavProps={{
          background: Theme.PrimaryWhite,
          elevate: 'none',
          scrollable: true,
          borderline: Theme.PrimaryBorderColor,
          style: {
            overflow: 'visible',
          },
        }}
        sideNavProps={{
          float: window.innerWidth <= 480 ? true : false,
          background: '#FFF',
          brandHeight: '30px',
          borderline: Theme.PrimaryBorderColor,
          pillSideLink: true,
          brand: (
            <SideBarToogle>
              <Box margin="0 0 0 4px">
                <img src={Logo} alt="safsims" style={{ width: '100%' }} />
              </Box>
            </SideBarToogle>
          ),
          menuList: menuItems,
        }}
        sideNavContent={
          <StyledFragment>
            <Box
            // style={{
            //   position: 'absolute',
            //   bottom: '20px',
            //   left: '0',
            //   width: '100%',
            // }}
            >
              <FreshWorksWidget />
              <PermissionChecker permission={configurationView_P && siteUserType === 'staff'}>
                <SideLink className="settings" onClick={() => history('/configurations')}>
                  <a style={{ cursor: 'pointer' }}>
                    <i className="saf-setting-5" /> <span>Configuration</span>
                  </a>
                </SideLink>
              </PermissionChecker>
            </Box>
          </StyledFragment>
        }
        topNavContent={
          <TopNavComponent
            activeUserType={activeUserType}
            userTypes={userTypes}
            schoolList={schoolList}
            logout={logout}
            setOpenSchoolSwitchModal={setOpenSchoolSwitchModal}
          />
        }
      >
        {currentUser.user_type === 'staff' && !onboarded && superAdmin && !isHalfwayModalOpen && (
          <Onboarding />
        )}

        <HalfwayModal />

        <IdleModal
          open={idleModal}
          resume={resume}
          logout={() => {
            setUserLogout(true);
            logout();
          }}
        />

        <Box
          pad="100px 0 0 0"
          background={Theme.PrimaryWhite}
          style={{ minHeight: '100vh', height: 'auto' }}
        >
          {isSubscriptionUser && onboardCheck && <SubscriptionCheckRedirection />}
          <Outlet />
        </Box>
        {currentUser.user_type === 'parent' ? (
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? <BottomNav navItems={navItems} /> : null;
            }}
          </Media>
        ) : null}
        {currentUser.user_type === 'staff' ? (
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <BottomNav
                  navItems={BottomNavItems}
                  style={{
                    boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.1)',
                  }}
                />
              ) : null;
            }}
          </Media>
        ) : null}
      </Layout>

      <FeatureHidden />
      <FinishOnboardingModal />
      <SchoolSwitchModal
        open={openSchoolSwitchModal}
        close={() => setOpenSchoolSwitchModal(false)}
        schoolList={schoolList}
      />
    </>
  );
}

const mapStateToProps = createStructuredSelector({
  smsView: select_ns_sms_view,
  emailView: select_ns_email_view,
  // staffView: select_safsims_staff_view,
  // studentView: select_safsims_student_view,
  studentProfileView: select_safsims_student_profile_view,
  parentView: select_safsims_parent_view,
  classlevelView: select_safsims_classlevel_view,
  classArmView: select_safsims_arm_view,
  staffEdit: select_safsims_staff_edit,
  siteConfig: selectSiteConfig,
  usersView: select_safsims_users_view,
  usersEdit: select_safsims_users_edit,
  usersCreate: select_safsims_users_create,
  usersDelete: select_safsims_users_delete,
  rolesView: select_safsims_roles_view,
  rolesEdit: select_safsims_roles_edit,
  rolesCreate: select_safsims_roles_create,
  rolesDelete: select_safsims_roles_delete,
  viewSettings: select_safsims_settings_general,
  viewFeeSettings: select_safsims_settings_fees,
  viewAcademicSettings: select_safsims_settings_academic,
  parentProfileView: select_safsims_view_parent_profile,
  accountDashboardView: select_safsims_fees_view,
  classesView: select_safsims_classes_view,
  broadsheetView: select_safsims_broadsheet_view,
  currentStaffClassView: selectCurrentStaffClassView,
  currentUser: selectCurrentUser,
  activeUserType: selectActiveUserType,
  userTypes: selectUserTypes,
  isLoggedIn: selectIsLoggedIn,
  currentSession: selectCurrentSession,
  currentTermName: selectCurrentTermDescription,
  schoolInformation: selectSchoolInfo,
  view: selectView,
  getStarted: selectGetStarted,
  doneSteps: selectDoneSteps,
  showWizard: selectShowWizard,
  onboarded: selectOnboarded,
  modules: selectModules,
  showWelcomeTour: selectShowWelcomeTour,
  showHowToTour: selectShowHowToTour,
  currentStaffSubjects: selectCurrentStaffSubjects,
  currentSubscriptionLoading: selectCurrentSubscriptionLoading,
  currentTermLoading: selectCurrentTermLoading,
});

const mapDispatchToProps = (dispatch) => ({
  fetchCountries: () => dispatch(fetchCountriesStart()),
  confirmUserPrivileges: (type) => dispatch(confirmUserPrivileges(type)),
  fetchUser: (data) => dispatch(userDetailsFetchStart(data)),
  setAccessToken: (data) => dispatch(setAccessToken(data)),
  setCurrentUser: (data) => dispatch(setCurrentUserDetails(data)),
  getcurrentTerm: () => dispatch(getCurrentTermStart()),
  resetLoginResponse: (data) => dispatch(setLoginResponses(data)),
  logoutUser: () => dispatch(logoutUser()),
  setUserLogout: (data) => dispatch(setUserLogout(data)),
  switchUserType: (data) => dispatch(switchUserType(data)),
  handleUserTypeModal: (data) => dispatch(handleUserTypeModal(data)),
  fetchLevelsAssessments: (data) => dispatch(fetchLevelsAssessmentsStart(data)),
  resetPrivileges: () => dispatch(clearPrivileges()),
  setCurrentStaffSubjects: (data) => dispatch(setCurrentStaffSubjects(data)),
  setGetStarted: (data) => dispatch(setGetStarted(data)),
  setDoneSteps: (data) => dispatch(setDoneSteps(data)),
  handleShowWizard: (data) => dispatch(handleShowWizard(data)),
  setRun: (data) => dispatch(SetRun(data)),
  fetchAppModules: () => dispatch(fetchAppModulesStart()),
  fetchSchoolFeesConfig: () => dispatch(fetchSchoolFeesConfigStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(Dashboard);
