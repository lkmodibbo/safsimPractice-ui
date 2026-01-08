import axios from 'axios';
import { AuthenticationRestControllerService, User } from 'generated';
import { useCallback, useState } from 'react';
import config from 'utils/config';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const { API_BASE_URL } = config;

// import { request  } from '../core/request';

const useSchoolSwitch = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<User[]>([]);

  const fetchUsersSchools = useCallback(async ({ username }: { username: string }) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AuthenticationRestControllerService.getUserOrganizationsUsingGet({ username }),
      );
      setContent(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setContent([]);
      handleError(error);
    }
  }, []);

  const postSwitchSchool = useCallback(
    async ({ loginRequest, token }: { loginRequest: { username: string }; token: string }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          axios
            .create({
              baseURL: API_BASE_URL,
              headers: {
                'X-TENANT-ID': school_id,
                Authorization: `Bearer ${token}`,
              },
            })
            .post(`/passwordless-login`, loginRequest),
        );
        setLoading(false);

        return { success: true, response, data: response?.data };
      } catch (error) {
        setLoading(false);
        handleError(error);
        return { success: false, error, response: {} };
      }
    },
    [],
  );

  return {
    loadingFetch: loading,
    schoolList: content,
    fetchUsersSchools,
    postSwitchSchool,
  };
};

export default useSchoolSwitch;
