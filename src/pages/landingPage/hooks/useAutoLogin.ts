import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import useUserRolesGet from 'general-hooks/useUserRolesGet';
import { UmsRoleResponse } from 'generated/models/UmsRoleResponse';
import localforage from 'localforage';
import useStaffGet from 'pages/staff-management/hooks/useStaffGet';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSiteConfig } from 'redux/global-store/actions';
import { selectSiteConfig } from 'redux/global-store/selectors';
import { confirmUserPrivileges, setSuperAdmin } from 'redux/privileges/actions';
import {
  setAccessToken,
  setActiveUserType,
  setRefreshToken,
  setUserTypes,
  userLoginSuccess,
} from 'redux/users/actions';
import httpClient from 'utils/http-client';
import { getUrlParam } from 'utils/utils';

const useAutoLogin = () => {
  const accessToken = getUrlParam('at');
  const refreshToken = getUrlParam('rt');
  const id = getUrlParam('id') || '';
  const staffId = getUrlParam('staffId') || '';
  const { commenceOnboarding } = useOnboarding();

  const dispatch = useDispatch();
  const config = useSelector(selectSiteConfig);

  const { roles, loadingRoles } = useUserRolesGet({ id });
  const { staff, loadingStaff } = useStaffGet({ id: staffId });

  const verifyUserPrivileges = (roles: UmsRoleResponse[]) => {
    roles.map((item, iIndex) => {
      item.privileges?.map((privilege, pIndex) => {
        const word = String(privilege.name)
          .replace(/:/g, '_')
          .replace(/-/g, '')
          .concat('_TRUE')
          .toUpperCase();
        dispatch(confirmUserPrivileges(word));
        if (iIndex === roles.length - 1 && pIndex === (item.privileges || [])?.length - 1) {
          dispatch(setSuperAdmin(true));
          dispatch(userLoginSuccess({ ...staff, user_type: 'staff' }));
          commenceOnboarding();
        }
      });
    });
  };

  useEffect(() => {
    if (accessToken && refreshToken) {
      dispatch(setAccessToken(accessToken));
      dispatch(setRefreshToken(refreshToken));
      dispatch(setSiteConfig({ ...config, accessToken }));
      localforage.setItem('access_token', accessToken);
      httpClient.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      localforage.setItem('refresh_token', refreshToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, refreshToken]);

  useEffect(() => {
    if (roles.length) {
      verifyUserPrivileges(roles);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, roles]);

  useEffect(() => {
    if (staff) {
      dispatch(
        setUserTypes([
          {
            user_type: 'staff',
            ...staff,
          },
        ]),
      );
      dispatch(setActiveUserType('staff'));
    }
  }, [staff, dispatch]);

  return {
    loading: loadingRoles || loadingStaff,
  };
};

export default useAutoLogin;
