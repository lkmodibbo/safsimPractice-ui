import {
  Box,
  Button,
  Checkbox,
  DashCard,
  Layout,
  Loader,
  Notify,
  SplitLoginLayout,
  Text,
} from '@flexisaf/flexibull2';
import { useEffect, useState } from 'react';

import wlogo from 'assets/logo-white.png';
import loginImg from 'assets/safman.svg';
import { Theme } from 'config/theme';
import qs from 'query-string';
import { createForm } from 'rc-form';
import { connect, useDispatch } from 'react-redux';
import { fetchHomePageStart } from 'redux/configuration/actions';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { handleError } from '../../utils/utils';
import { ProfileImg } from '../staff-management/styles';

import { selectSchoolInfo } from 'redux/configuration/selector';

import { PrimaryExtInput } from 'components/Input/PrimaryExtInput';
import moment from 'moment';
import { useLocation, useNavigate } from 'react-router-dom';
import { logoutUser, resetPasswordStart } from 'redux/users/actions';
import httpClient from 'utils/http-client';
import {
  selectIsLoading,
  selectResetPassword,
  selectTokenExpired,
} from '../../redux/users/selectors';

const Error = styled.em`
  color: #ea2a8a;
  display: block;
  margin-top: 4px;
`;

const StyledDiv = styled.div`
  width: 100vh;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  margin-top: 300px;
`;

export const ConfirmPasswordReset = ({ form, schoolInfo, fetchSchoolConfig }) => {
  const { getFieldProps, getFieldError, validateFields } = form;
  let errors;
  const navigate = useNavigate();
  const [moreThan8chars, setMoreThan8chars] = useState<boolean>(false);
  const [lowerCaseAndUppercase, setLowerCaseAndUppercase] = useState<boolean>(false);
  const [oneNumber, setOneNumber] = useState<boolean>(false);
  const [specialCharacter, setSpecialCharacter] = useState<boolean>(false);
  const [dbToken, setDbToken] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [hasVerified, setHasVerified] = useState<boolean>(false);

  const { pathname } = useLocation();
  const isActivation = pathname === '/confirm';
  const { token, user } = qs.parse(window.location.search);

  const verifyToken = async (payload) => {
    setLoading(true);
    try {
      const { data } = await httpClient.post('/auth/confirm-user', payload);
      if (data.token) {
        setDbToken(data.token);
        setHasVerified(true);
      } else {
        setHasVerified(false);
        Notify(
          `An error occured while verifying your account. 
          Refresh the page to try again. Please contact support if issue persists.`,
          { status: 'error' },
        );
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setHasVerified(false);
      handleError(error);
    }
  };

  const resetPassword = async (payload) => {
    setLoading(true);
    try {
      const { data } = await httpClient.post('/auth/password/reset', payload);
      setLoading(false);
      Notify('Your new password has been saved. Log into your account.');
      navigate('/login');
    } catch (error) {
      setLoading(false);
      handleError(error);
      if (isActivation) {
        const data = {
          token,
          user_id: user,
        };
        verifyToken(data);
      }
    }
  };

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(logoutUser());
    if (!schoolInfo?.basic_school_information_dto?.school_name) {
      fetchSchoolConfig();
    }
    if (isActivation) {
      const data = {
        token,
        user_id: user,
      };
      verifyToken(data);
    } else {
      setHasVerified(true);
      setDbToken(token as string);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActivation]);

  const submit = () => {
    const { user } = qs.parse(window.location.search);
    validateFields((err, values) => {
      const { confirm_password, password } = values;
      if (!err) {
        if (password === confirm_password) {
          const data = {
            token: dbToken,
            password,
            user_id: user,
          };
          resetPassword(data);
        } else {
          Notify('Passwords must match', { status: 'error' });
        }
      }
    });
  };

  const containsSpecialChars = (str) => {
    // eslint-disable-next-line no-useless-escape
    const specialChars = /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;
    return specialChars.test(str);
  };

  const handlePasswordPolicy = (event) => {
    event.stopPropagation();

    const value = event.target.value;

    if (value.length >= 8) {
      setMoreThan8chars(true);
    } else {
      setMoreThan8chars(false);
    }

    if (value.match('^(?=.*[A-Z])(?=.*[a-z]).*$')) {
      setLowerCaseAndUppercase(true);
    } else {
      setLowerCaseAndUppercase(false);
    }

    if (value.match('^(?=.*[0-9]).*$')) {
      setOneNumber(true);
    } else {
      setOneNumber(false);
    }

    if (containsSpecialChars(value)) {
      setSpecialCharacter(true);
    } else {
      setSpecialCharacter(false);
    }
  };

  const [viewPassword, setViewPassword] = useState(false);

  const handleViewPassword = (e) => {
    e.stopPropagation();

    setViewPassword(!viewPassword);
  };

  return (
    <div data-testid="login">
      <Layout theme={Theme}>
        <SplitLoginLayout
          brand={<img src={wlogo} alt="SAFSIMS Logo" width="150px" />}
          image={loginImg}
          leftFoot={
            <Box>
              <Text block>Version 1.0.0</Text>
              <Text>
                Copyright © {moment().format('YYYY')} <strong>Flexisaf Edusoft Limited.</strong> All
                rights reserved.
              </Text>
            </Box>
          }
          rightTop={
            <div style={{ display: 'inline-flex', alignItems: 'center' }}>
              <ProfileImg
                height="50px"
                width="50px"
                src={schoolInfo?.basic_school_information_dto?.logo}
                alt={schoolInfo?.basic_school_information_dto?.school_name}
              />
              <Text style={{ marginLeft: '10px' }}>
                {schoolInfo?.basic_school_information_dto?.school_name}
              </Text>
            </div>
          }
          rightFoot={
            <Box>
              <Text>Help</Text>&nbsp;&nbsp;&nbsp;
              <Text>Privacy Policy</Text>&nbsp;&nbsp;&nbsp;
              <Text>Terms &amp; conditions</Text>
            </Box>
          }
        >
          {loading ? (
            <Box
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
              }}
            >
              <Loader />
            </Box>
          ) : (
            <>
              {hasVerified ? (
                <Box>
                  <Text block size="1.8rem">
                    Set Your Password
                  </Text>
                  <Box height="0.5rem" />
                  <Text>Choose a password to start/continue using the app </Text>
                  <Box height="1.5rem" />
                  <PrimaryExtInput
                    label="Enter Password"
                    name="password"
                    type={viewPassword ? 'text' : 'password'}
                    required
                    forminput={errors}
                    min="8"
                    error={(errors = getFieldError('password') ? 'Password is required' : null)}
                    {...getFieldProps('password', {
                      onChange: (res) => handlePasswordPolicy(res),
                      rules: [{ required: true }],
                    })}
                  />
                  <Error className="error">Password must contain</Error>
                  <div className="center">
                    <ul>
                      <li className={moreThan8chars ? 'done' : ''}>Minimum of 8 characters</li>
                      <li className={lowerCaseAndUppercase ? 'done' : ''}>
                        One uppercase letter and One lowercase
                      </li>
                      <li className={oneNumber ? 'done' : ''}>One number</li>
                      <li className={specialCharacter ? 'done' : ''}>One special character</li>
                    </ul>
                  </div>
                  <PrimaryExtInput
                    label="Confirm Password"
                    name="confirm_password"
                    type={viewPassword ? 'text' : 'password'}
                    required
                    errors="error"
                    min="8"
                    forminput={errors}
                    error={
                      (errors = getFieldError('confirm_password')
                        ? 'Confirm password is required'
                        : null)
                    }
                    {...getFieldProps('confirm_password', {
                      rules: [{ required: true, min: 8 }],
                    })}
                  />
                  <Box margin="20px 0">
                    <Checkbox
                      label="View password"
                      elevate="high"
                      onClick={(e) => handleViewPassword(e)}
                    />
                  </Box>
                  <Box
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'auto max-content max-content',
                      gridGap: '10px',
                    }}
                    pad="20px 0 0 0"
                  >
                    <Box>
                      <Button
                        round
                        elevate="high"
                        height={46}
                        pad="0 0 0 35px"
                        onClick={submit}
                        progress={loading}
                        disabled={
                          [moreThan8chars, lowerCaseAndUppercase, oneNumber, specialCharacter].some(
                            (item) => item === false,
                          ) || loading
                        }
                        iconRight={<i className="saf-lock-1" style={{ fontSize: '20px' }} />}
                      >
                        Set My Password & Login
                      </Button>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box>
                  <DashCard>
                    <Text
                      style={{ textAlign: 'center', color: '#707070' }}
                      bold
                      block
                      size="1.3rem"
                    >
                      "Sorry, your {isActivation ? 'activation' : 'verification'} link expired!"
                    </Text>
                    <Text
                      style={{
                        textAlign: 'center',
                        margin: '15px 0',
                        color: '#707070',
                      }}
                    >
                      Please request for a new {isActivation ? 'activation' : 'verification'} link.
                      Thank you.
                    </Text>
                    <Box align="right">
                      <a href={'/send-reset-link'}>
                        <Text color={Theme.PrimaryColor}>{'Resend link'}</Text>
                      </a>
                    </Box>
                  </DashCard>
                </Box>
              )}
            </>
          )}
        </SplitLoginLayout>
      </Layout>
    </div>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectIsLoading,
  tokenExpired: selectTokenExpired,
  isResetPassword: selectResetPassword,
  schoolInfo: selectSchoolInfo,
});

const mapDispatchToProps = (dispatch) => ({
  resetPassword: (data) => dispatch(resetPasswordStart(data)),
  fetchSchoolConfig: () => dispatch(fetchHomePageStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(createForm()(ConfirmPasswordReset));
