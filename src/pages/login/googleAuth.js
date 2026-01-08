import { Button, Layout, Loader } from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import qs from 'query-string';
import { useEffect, useState } from 'react';
import { connect, useDispatch } from 'react-redux';
import { selectSiteConfig } from 'redux/global-store/selectors';
import { confirmUserPrivileges, setUserPrivileges } from 'redux/privileges/actions';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import Disconnect from '../../assets/plug.svg';
import { getUserDetailsStart, setActiveUserType } from '../../redux/users/actions';
import { selectButtonLoading, selectLoginResponses } from '../../redux/users/selectors';
import useLoginResponse from './hooks/useLoginResponse';

const StyledDiv = styled.div`
  width: 100vh;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  margin-top: 250px;
  & div {
    width: 45%;
    text-align: center;
  }
`;

export const GoogleAuth = ({
  getUserDetails,
  confirmUserPrivileges,
  siteConfig,
  loginResponses,
}) => {
  const [error, setError] = useState(true);

  const { checkOnboardingStatus } = useOnboarding();
  const { handleLoginResponse } = useLoginResponse({
    checkOnboardingStatus: checkOnboardingStatus,
  });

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

  const dispatch = useDispatch();

  const handlePrivileges = (userRoles) => {
    const allPrivileges = userRoles?.flatMap((role) => role?.role?.privileges || []);

    const obj = {};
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
    const { transfer_code, loginMode, isAdminApp } = qs.parse(window.location.search);
    if (loginMode === 'mobileapp' && transfer_code) {
      const safsims_mobile_url = isAdminApp ? 'safsims' : 'safsimsparent';
      window.location.href = `${safsims_mobile_url}://open?value=${transfer_code}`;
      return;
    }
    if (transfer_code) {
      const config = siteConfig;
      getUserDetails({
        code: transfer_code,
        verifyUserPrivileges,
        handlePrivileges,
        callback: () => setError(false),
        config,
      });
    } else {
      setError(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Layout theme={Theme}>
      <StyledDiv>
        {error ? (
          <Loader />
        ) : (
          <div>
            <img src={Disconnect} alt="" />
            <h2>User Not Found</h2>
            <p>The user with that email address does not exist or is wrong.</p>
            <Button
              spaceRight
              icon={<i className="saf-arrow-left-2" />}
              onClick={() => window.history.go(-2)}
            >
              Back to login
            </Button>
          </div>
        )}
      </StyledDiv>
    </Layout>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  siteConfig: selectSiteConfig,
  loginResponses: selectLoginResponses,
});

const mapDispatchToProps = (dispatch) => ({
  getUserDetails: (data) => dispatch(getUserDetailsStart(data)),
  confirmUserPrivileges: (type) => dispatch(confirmUserPrivileges(type)),
  setActiveUserType: (type) => dispatch(setActiveUserType(type)),
});

export default connect(mapStateToProps, mapDispatchToProps)(GoogleAuth);
