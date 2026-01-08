import { Box, Button, DashCard, Layout, SplitLoginLayout, Text } from '@flexisaf/flexibull2';
import wlogo from 'assets/logo-white.png';
import loginImg from 'assets/safman.svg';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';

import { PrimaryExtInput } from 'components/Input/PrimaryExtInput';
import { Theme } from 'config/theme';
import { ProfileImg } from 'pages/staff-management/styles';
import { useDispatch, useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

import { fetchHomePageStart } from 'redux/configuration/actions';
import { logoutUser } from 'redux/users/actions';

const Error = styled.em`
  color: #ea2a8a;
  display: block;
  margin-top: 4px;
`;

export const SendResetLink = ({ form }) => {
  const dispatch = useDispatch();
  const schoolInfo = useSelector(selectSchoolInfo);

  useEffect(() => {
    dispatch(logoutUser());
    if (!schoolInfo?.basic_school_information_dto?.school_name) {
      dispatch(fetchHomePageStart());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [hasSentLink, setHasSentLink] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const { getFieldProps, getFieldError, validateFields } = form;
  let errors;

  const sendPasswordResetLink = async (email: string) => {
    setLoading(true);
    try {
      await httpClient.post('/auth/password/reset-request', {
        username: email,
      });
      setLoading(false);
      setHasSentLink(true);
    } catch (error) {
      setLoading(false);
      setHasSentLink(false);
      handleError(error);
    }
  };

  const submit = () => {
    validateFields((err, values) => {
      const { email } = values;
      if (!err) {
        sendPasswordResetLink(email);
      }
    });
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
                Copyright © 2020 <strong>Flexisaf Edusoft Limited.</strong> All rights reserved.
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
          {!hasSentLink ? (
            <Box>
              <Text block size="1.8rem">
                Send Reset Link
              </Text>
              <Box height="0.5rem" />
              <Text>Enter your email to send the reset link </Text>
              <Box height="1.5rem" />
              <PrimaryExtInput
                label="Enter Your Email"
                name="email"
                type="email"
                required
                forminput={errors}
                error={(errors = getFieldError('emai') ? 'Email is required' : null)}
                {...getFieldProps('email', {
                  rules: [{ required: true }],
                })}
              />
              {
                (errors = getFieldError('email') && (
                  <Error className="error">{(errors = getFieldError('email'))}</Error>
                ))
              }
              <Box
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'max-content auto',
                  gridGap: '10px',
                  alignItems: 'center',
                }}
                pad="20px 0 0 0"
              >
                <Box>
                  <Text>
                    <a href="/">
                      <Text style={{ cursor: 'pointer' }} color={Theme.PrimaryColor}>
                        <i className="saf-arrow-left" />
                      </Text>
                      <Text style={{ cursor: 'pointer' }} color={Theme.PrimaryColor}>
                        Back to login
                      </Text>
                    </a>
                  </Text>
                </Box>
                <Box align="right">
                  <Button
                    elevate="high"
                    height={46}
                    onClick={submit}
                    progress={loading}
                    iconRight={<i className="saf-send-2" style={{ fontSize: '20px' }} />}
                  >
                    Send reset link
                  </Button>
                </Box>
              </Box>
            </Box>
          ) : (
            <Box>
              <DashCard>
                <Text style={{ textAlign: 'center', color: '#707070' }} bold block size="1.3rem">
                  Password Reset Link Sent
                </Text>
                <Text
                  style={{
                    textAlign: 'center',
                    margin: '15px 0',
                    color: '#707070',
                  }}
                >
                  A password reset link was sent to your email address. Please click the link in the
                  message to reset your password. Thank you.
                </Text>
                <Box align="right">
                  <a href="/login">
                    <Text color={Theme.PrimaryColor}>Login Page</Text>
                  </a>
                </Box>
              </DashCard>
            </Box>
          )}
        </SplitLoginLayout>
      </Layout>
    </div>
  );
};

export default createForm()(SendResetLink);
