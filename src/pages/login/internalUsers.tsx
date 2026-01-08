import {
  Avatar,
  Box,
  Button,
  Layout,
  Notify,
  RadioButton,
  SplitLoginLayout,
  Text,
} from '@flexisaf/flexibull2';
import wlogo from 'assets/logo-white.png';
import loginImg from 'assets/safman.svg';
import { PrimaryExtInput } from 'components/Input/PrimaryExtInput';
import { Theme } from 'config/theme';
import { AuthenticationRestControllerService } from 'generated';
import moment from 'moment';
import { createForm } from 'rc-form';
import { useCallback, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import { school_id } from 'utils/constants';
import { handleError } from 'utils/utils';

const Error = styled.em`
  color: #ea2a8a;
  display: block;
  margin-top: 4px;
`;

interface IRequestParam {
  first_name: string;
  surname: string;
  email: string;
  gender: 'FEMALE' | 'MALE';
}
interface IInternalUsersParams {
  request: IRequestParam;
  xTenantId: string;
}

export const InternalUsers = ({ form }) => {
  const [gender, setGender] = useState<'FEMALE' | 'MALE'>('MALE');

  const [loading, setLoading] = useState<boolean>(false);

  const schoolInfo = useSelector(selectSchoolInfo);

  const signUpInternalUser = useCallback(async (params: IInternalUsersParams) => {
    setLoading(true);
    try {
      const response = await AuthenticationRestControllerService.signupInternalUserUsingPost(
        params,
      );
      setLoading(false);
      Notify('Account registered successfully.', { status: 'success' });
    } catch (error) {
      const err = handleError(error);
      setLoading(false);
    }
  }, []);

  const { getFieldProps, getFieldError, validateFields } = form;
  let errors;

  const startRegister = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!/@flexisaf.com\s*$/.test(values.email)) {
          Notify('Email must be a Flexisaf domain', { status: 'error' });
          return;
        }
        const request: IRequestParam = {
          first_name: values.first_name,
          surname: values.last_name,
          email: values.email,
          gender: gender,
        };
        const params = {
          request,
          xTenantId: school_id,
        };
        signUpInternalUser(params);
      } else {
        Notify('Please fill all fields', { status: 'error' });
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
                Copyright © {moment().format('YYYY')} <strong>Flexisaf Edusoft Limited.</strong> All
                rights reserved.
              </Text>
            </Box>
          }
          rightTop={
            <div style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Media query="(max-width: 480px)">
                {(matches) => {
                  return matches ? (
                    <>
                      <Avatar
                        round
                        size="50px"
                        src={schoolInfo?.basic_school_information_dto?.logo || ''}
                        name={schoolInfo?.basic_school_information_dto?.school_name || ''}
                      />
                    </>
                  ) : (
                    <>
                      <Avatar
                        round
                        size="50px"
                        src={schoolInfo?.basic_school_information_dto?.logo || ''}
                        name={schoolInfo?.basic_school_information_dto?.school_name || ''}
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
          <Box>
            <Text block capitalize size="1.8rem">
              Register
            </Text>

            <Box height="1.5rem" />
            <PrimaryExtInput
              label="First Name"
              name="first_name"
              maxLength={20}
              required
              error={(errors = getFieldError('first_name') ? 'First name is required' : null)}
              {...getFieldProps('first_name', {
                initialValue: '',
                rules: [{ required: true }],
              })}
            />
            <PrimaryExtInput
              label="Last Name"
              name="last_name"
              maxLength={20}
              required
              error={(errors = getFieldError('last_name') ? 'Last name is required' : null)}
              {...getFieldProps('last_name', {
                initialValue: '',
                rules: [{ required: true }],
              })}
            />
            <PrimaryExtInput
              label="Email"
              name="email"
              type="email"
              required
              error={(errors = getFieldError('email') ? getFieldError('email') : null)}
              {...getFieldProps('email', {
                initialValue: '',
                rules: [{ required: true, type: 'email' }],
              })}
            />
            <Box>
              <Text
                style={{ fontStyle: 'italic', textTransform: 'uppercase' }}
                color={Theme.PrimaryRed}
              >
                {errors}
              </Text>
            </Box>
            <Box margin="15px 0">
              <Text block uppercase>
                Gender
              </Text>
              <Box margin="10px 0">
                <RadioButton
                  onClick={() => setGender('MALE')}
                  checked={gender === 'MALE' ? true : false}
                  name="gender"
                  label="Male"
                  elevate="high"
                />
                <RadioButton
                  onClick={() => setGender('FEMALE')}
                  checked={gender === 'FEMALE' ? true : false}
                  name="gender"
                  label="Female"
                  elevate="high"
                />
              </Box>
            </Box>
            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <Box>
                    <Box margin="25px 0 20px">
                      <Button
                        progress={loading}
                        elevate="high"
                        height={46}
                        pad="0 0 0 35px"
                        block
                        iconRight={<i className="flexibull-angle-right" />}
                        onClick={() => startRegister()}
                      >
                        Register
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box pad="20px 0 0 0" margin="0 0 0 350px">
                    <Button
                      progress={loading}
                      elevate="high"
                      height={46}
                      pad="0 0 0 35px"
                      block
                      iconRight={<i className="flexibull-angle-right" />}
                      onClick={() => startRegister()}
                    >
                      Register
                    </Button>
                  </Box>
                );
              }}
            </Media>
          </Box>
        </SplitLoginLayout>
      </Layout>
    </div>
  );
};

export default createForm()(InternalUsers);
