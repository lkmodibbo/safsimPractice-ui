import { ParentSignupDto, ParentSignupRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useSingleSignupRequestGet = ({ id }: IProps) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [signupRequest, setRequest] = useState<ParentSignupDto | undefined>(undefined);

  const getRequest = async (id: string) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ParentSignupRestControllerService.getParentSignupRequestUsingGet({
          id,
        }),
      );
      setRequest(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    if (id) {
      getRequest(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return {
    loadingRequest: loading,
    signupRequest,
  };
};

export default useSingleSignupRequestGet;
