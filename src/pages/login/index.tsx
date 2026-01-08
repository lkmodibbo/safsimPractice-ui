import {
  Avatar,
  Box,
  Button,
  CardSelector,
  Checkbox,
  Layout,
  Loader,
  Spacer,
  SplitLoginLayout,
  Text,
} from '@flexisaf/flexibull2';
import wlogo from 'assets/logo-white.png';
import blogo from 'assets/logo.svg';
import loginImg from 'assets/safman.svg';
import { PrimaryExtInput } from 'components/Input/PrimaryExtInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme as SiteTheme, setSiteTheme } from 'config/theme';
import moment from 'moment';
import { createForm } from 'rc-form';
import { useEffect, useRef, useState } from 'react';
import Media from 'react-media';
import { connect, useDispatch, useSelector } from 'react-redux';
import { fetchHomePageStart } from 'redux/configuration/actions';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { setSiteConfig } from 'redux/global-store/actions';
import { selectSiteConfig } from 'redux/global-store/selectors';
import {
  clearPrivileges,
  confirmUserPrivileges,
  setUserPrivileges,
} from 'redux/privileges/actions';
import {
  SetDisableLogin,
  googleAuthLoginStart,
  handleUserTypeModal,
  logoutUser,
  setAccessToken,
  setActiveUserType,
  setCurrentStaffSubjects,
  setLoginAttempts,
  switchUserType,
  updateAppUserState,
  userLoginStart,
} from 'redux/users/actions';
import {
  selectAccessToken,
  selectDisableLogin,
  selectDisableLoginTime,
  selectIsLoading,
  selectLoginAttempts,
  selectLoginResponses,
  selectUserTypeModal,
  selectUserTypes,
} from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { school_id } from 'utils/constants';
import Google from '../../assets/google.svg';

import useAutoLogin from 'pages/landingPage/hooks/useAutoLogin';
import qs from 'query-string';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import {
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';
import PackageJSON from '../../../package.json';
import useLoginResponse from './hooks/useLoginResponse';
import AccountVerificationModal from './modals/AccountVerificationModal';

const Error = styled.em`
  color: #ea2a8a;
  display: block;
  margin-top: 4px;
`;

const LoginArea = styled.div`
  min-height: 100vh;
  & > .flexi-login-splitlayout {
    & > .flexi-login-right {
      & > .flexi-login-right-cage {
        & > .flexi-login-right-top {
          padding-bottom: 0 !important;
        }

        & > .flexi-login-right-foot {
          padding-top: 0 !important;
        }

        @media (max-width: 480px) {
          & > .flexi-login-right-top {
            padding-top: 20px !important;
            padding-bottom: 0px !important;
          }

          & > .flexi-login-right-foot {
            padding: 0 20px !important;
          }
        }
      }

      @media (max-width: 480px) {
        & > .flexi-login-brand {
          top: 20px !important;
        }

        & > .flexi-login-left-foot {
          padding-bottom: 10px !important;
        }
      }
    }
  }
`;

export const LoginScreen = ({
  loginResponses,
  setSiteConfig,
  siteConfig,
  logoutUser,
  schoolInfo,
  fetchSchoolConfig,
  confirmUserPrivileges,
  userLoginStart,
  loading,
  handleUserTypeModal,
  switchUserType,
  userTypeModal,
  userTypes,
  accessToken,
  form,
  googleAuthLogin,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [viewPassword, setViewPassword] = useState(false);
  const [Theme, setTheme] = useState(SiteTheme);

  const base_url = window.location.origin;

  const dispatch = useDispatch();
  const { loading: autoLoginLoading } = useAutoLogin();
  const { checkOnboardingStatus } = useOnboarding();
  const { userType, setUserType, handleLoginResponse, handleRedirect } = useLoginResponse({
    checkOnboardingStatus: checkOnboardingStatus,
  });

  const { em } = qs.parse(location.search);

  useEffect(() => {
    if (em) {
      setUsername(em as string);
    }
  }, [em]);

  const verifyUserPrivileges = (roles) => {
    roles.map((item) => {
      item.role.privileges.map((privilege) => {
        const word = String(privilege.name)
          .replace(/:/g, '_')
          .replace(/-/g, '')
          .concat('_TRUE')
          .toUpperCase();
        confirmUserPrivileges(word);
      });
    });
  };

  const handlePrivileges = (userRoles) => {
    const allPrivileges = userRoles?.flatMap((role) => role?.role?.privileges || []);

    const obj: Record<string, any> = {};
    allPrivileges?.forEach((priv) => {
      obj[priv.name] = priv;
    });

    dispatch(setUserPrivileges(obj));
  };

  useEffect(() => {
    if (loginResponses) {
      handleLoginResponse(loginResponses);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginResponses]);

  useEffect(() => {
    const storedEmail = localStorage.getItem('userEmail');
    if (storedEmail) {
      setUsername(storedEmail);
    }
  }, []);

  const logout = () => {
    dispatch(clearPrivileges());
    logoutUser();
    dispatch(setCurrentStaffSubjects([]));
  };

  useEffect(() => {
    fetchSchoolConfig(school_id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (schoolInfo?.basic_school_information_dto?.color) {
      setSiteTheme(schoolInfo.basic_school_information_dto.color);
      setTheme({ ...SiteTheme, PrimaryColor: schoolInfo.basic_school_information_dto.color });
    }
  }, [schoolInfo]);

  const { getFieldProps, getFieldError, validateFields } = form;
  let errors;

  const loginAttempts = useSelector(selectLoginAttempts);
  const savedTime: any = useSelector(selectDisableLoginTime);
  const disableLogin = useSelector(selectDisableLogin);

  const calculateTime = new Date().getTime() - savedTime;
  const timer = Math.round(calculateTime / 1000);
  const remaining_time = 1800 - timer;

  const [counter, setCounter] = useState(remaining_time);

  const accountVerificationModalOpen = useAppSelector(
    (state) => state.users.accountVerificationModalOpen,
  );

  const onVerificationClose = () => {
    dispatch(
      updateAppUserState({
        accountVerificationModalOpen: false,
      }),
    );
  };

  const timerRef = useRef<any>();

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (counter > 0 && loginAttempts === 5) {
      timerRef.current = setTimeout(() => setCounter(counter - 1), 1000);
      dispatch(SetDisableLogin(true));
      setTimeout(() => {
        dispatch(SetDisableLogin(false));
        dispatch(setLoginAttempts(0));
      }, counter * 1000);
    }

    if (counter === 0) {
      setCounter(1800);
      clearTimeout(timerRef.current);
    }
  }, [counter, dispatch, loginAttempts]);

  useEffect(() => {
    setCounter(remaining_time);
  }, [remaining_time]);

  const startLogin = () => {
    validateFields((err, values) => {
      if (!err) {
        const config = siteConfig;
        const data = {
          username: values.email,
          password: values.password,
          config,
          loginAttempts,
          callBack: (data) => {
            handlePrivileges(data);
            verifyUserPrivileges(data);
          },
        };
        setUsername(values.email);
        setPassword(values.password);
        userLoginStart(data);
      }
    });
  };
  const onEnter = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      startLogin();
    }
  };

  const handleViewPassword = (e) => {
    e.stopPropagation();
    setViewPassword(!viewPassword);
  };

  const isSuperAdmin = useSelector(select_super_admin);
  const isAdmin = useSelector(select_school_admin);
  const isDirector = useSelector(select_school_director);

  const onSubmit = () => {
    const userRoles = { isSuperAdmin, isAdmin, isDirector };
    handleRedirect({
      userTypes,
      userRoles,
    });
  };

  return (
    <div data-testid="login">
      <Layout theme={Theme}>
        <LoginArea>
          <SplitLoginLayout
            brand={
              window.innerWidth <= 480 ? (
                <img src={blogo} alt="SAFSIMS Logo" width="120px" />
              ) : (
                <img src={wlogo} alt="SAFSIMS Logo" width="150px" />
              )
            }
            image={loginImg}
            leftFoot={
              <Box style={{ margin: '0', padding: '0' }}>
                <Text block>Version {PackageJSON?.version ?? `1.0.0`}</Text>
                <Text>
                  Copyright © {moment().format('YYYY')} <strong>Flexisaf Edusoft Limited.</strong>{' '}
                  All rights reserved.
                </Text>
              </Box>
            }
            rightTop={
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  margin: '0',
                  padding: '0',
                  width: '100%',
                }}
              >
                <Media query="(max-width: 480px)">
                  {(matches) => {
                    return matches ? (
                      <>
                        <Avatar
                          round
                          size="50px"
                          src={schoolInfo?.basic_school_information_dto?.logo || ''}
                          name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                          style={{ marginLeft: 'auto' }}
                        />
                      </>
                    ) : (
                      <>
                        <Avatar
                          round
                          size="50px"
                          src={schoolInfo?.basic_school_information_dto?.logo || ''}
                          name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                          style={{ marginLeft: 'auto' }}
                        />
                        <Text style={{ marginLeft: '10px' }}>
                          {schoolInfo?.basic_school_information_dto?.school_name}
                        </Text>
                      </>
                    );
                  }}
                </Media>
              </div>
            }
            rightFoot={
              <Box align="right">
                <Text>
                  {' '}
                  <a href="http://support.safsims.com" target="_blank">
                    Help
                  </a>
                </Text>
                &nbsp;&nbsp;&nbsp;
                <Text>
                  {' '}
                  <a href="http://safsims.com/privacy" target="_blank">
                    Privacy Policy
                  </a>
                </Text>
                &nbsp;&nbsp;&nbsp;
              </Box>
            }
          >
            {!userTypeModal ? (
              <Box>
                <Text block capitalize size="1.8rem">
                  Login
                </Text>

                <Box height="1rem" />
                {autoLoginLoading ? (
                  <Box pad="150px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <>
                    <PrimaryExtInput
                      label="Email"
                      name="email"
                      type="email"
                      onKeyPress={onEnter}
                      required
                      value={username}
                      onChange={(res) => setUsername(res.target.value)}
                      forminput={errors}
                      error={(errors = getFieldError('email') ? 'Email is required' : null)}
                      {...getFieldProps('email', {
                        initialValue: username,
                        rules: [{ required: true, type: 'email' }],
                        validate: [],
                      })}
                    />
                    {
                      (errors = getFieldError('email') && (
                        <Error className="error">{(errors = getFieldError('email'))}</Error>
                      ))
                    }
                    <PrimaryExtInput
                      label="Password"
                      name="password"
                      type={viewPassword ? 'text' : 'password'}
                      onKeyPress={onEnter}
                      required
                      value={password}
                      onChange={(res) => setPassword(res.target.value)}
                      error={(errors = getFieldError('password') ? 'Password is required' : null)}
                      {...getFieldProps('password', {
                        rules: [{ required: true }],
                        initialValue: '',
                        validate: [],
                      })}
                    />
                    {
                      (errors = getFieldError('password') && (
                        <Error className="error">{(errors = getFieldError('password'))}</Error>
                      ))
                    }
                    {/* {!disableLogin && (
                <Error className="error">
                  Too many login attempts, please try again in {result}
                </Error>
              )} */}
                    <Box margin="16px 0">
                      <Checkbox
                        label="View password"
                        elevate="high"
                        onClick={(e) => handleViewPassword(e)}
                      />
                    </Box>
                    <Media query="(max-width: 480px)">
                      {(matches) => {
                        return matches ? (
                          <Box>
                            <Box vAlign>
                              <Box>
                                <Text>
                                  Forgot your password?{' '}
                                  <a href="send-reset-link">
                                    <Text
                                      style={{ cursor: 'pointer' }}
                                      bold
                                      color={Theme.PrimaryColor}
                                    >
                                      Click here
                                    </Text>
                                  </a>
                                </Text>
                              </Box>
                            </Box>
                            <Box margin="25px 0 20px">
                              <Button
                                progress={loading || autoLoginLoading}
                                elevate="high"
                                height={46}
                                pad="0 0 0 35px"
                                block
                                iconRight={<i className="flexibull-angle-right" />}
                                onClick={() => startLogin()}
                              >
                                Login
                              </Button>
                            </Box>
                            <Box margin="15px 0 10px">
                              <Button
                                elevate="high"
                                color="#fff"
                                block
                                fontColor="#333"
                                height={46}
                                iconLeft={<img src={Google} />}
                                onClick={() => googleAuthLogin(`${base_url}/auth`)}
                              >
                                Login with Google
                              </Button>
                            </Box>
                          </Box>
                        ) : (
                          <Box
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'auto max-content max-content',
                              gridGap: '10px',
                            }}
                            pad="20px 0 0 0"
                          >
                            <Box vAlign>
                              <Box>
                                <Text>
                                  Forgot your password?{' '}
                                  <a href="send-reset-link">
                                    <Text
                                      style={{ cursor: 'pointer' }}
                                      bold
                                      color={Theme.PrimaryColor}
                                    >
                                      Click here
                                    </Text>
                                  </a>
                                </Text>
                              </Box>
                            </Box>

                            <Button
                              elevate="high"
                              color="#fff"
                              block
                              fontColor="#333"
                              height={46}
                              iconLeft={<img src={Google} />}
                              onClick={() => googleAuthLogin(`${base_url}/auth`)}
                            >
                              Login with Google
                            </Button>

                            <Button
                              progress={loading || autoLoginLoading}
                              // disabled={disableLogin}
                              elevate="high"
                              height={46}
                              pad="0 0 0 35px"
                              block
                              iconRight={<i className="flexibull-angle-right" />}
                              onClick={() => startLogin()}
                            >
                              Login
                            </Button>
                          </Box>
                        );
                      }}
                    </Media>
                  </>
                )}
              </Box>
            ) : (
              <Box>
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
                      logout();
                      setUserType('');
                    }}
                    height={46}
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    iconLeft={<i className="flexibull-angle-left" />}
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => {
                      onSubmit();
                    }}
                    disabled={userType === ''}
                    height={46}
                    iconRight={<i className="flexibull-angle-right" />}
                  >
                    Proceed
                  </Button>
                </Box>
              </Box>
            )}
          </SplitLoginLayout>
        </LoginArea>
      </Layout>

      <AccountVerificationModal
        isOpen={accountVerificationModalOpen}
        email={username}
        onClose={onVerificationClose}
        callback={() => {
          const data = {
            username,
            password,
            config: siteConfig,
            loginAttempts,
            callBack: verifyUserPrivileges,
            checkOnboardingStatus,
            history,
          };
          userLoginStart(data);
          onVerificationClose();
        }}
      />
    </div>
  );
};

const mapStateToProps = createStructuredSelector({
  loginResponses: selectLoginResponses,
  siteConfig: selectSiteConfig,
  schoolInfo: selectSchoolInfo,
  loading: selectIsLoading,
  userTypeModal: selectUserTypeModal,
  userTypes: selectUserTypes,
  accessToken: selectAccessToken,
});

const mapDispatchToProps = (dispatch) => ({
  setSiteConfig: (data) => dispatch(setSiteConfig(data)),
  setAccessToken: (data) => dispatch(setAccessToken(data)),
  fetchSchoolConfig: () => dispatch(fetchHomePageStart()),
  confirmUserPrivileges: (type) => dispatch(confirmUserPrivileges(type)),
  setActiveUserType: (type) => dispatch(setActiveUserType(type)),
  userLoginStart: (data) => dispatch(userLoginStart(data)),
  googleAuthLogin: (callback_url) => dispatch(googleAuthLoginStart(callback_url)),
  handleUserTypeModal: (data) => dispatch(handleUserTypeModal(data)),
  switchUserType: (data) => dispatch(switchUserType(data)),
  logoutUser: () => dispatch(logoutUser()),
});

export default connect(mapStateToProps, mapDispatchToProps)(createForm()(LoginScreen));
