import { BankDto, BankRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchListOfBanksSuccess } from 'redux/bank-setting/actions';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useGetBanks = () => {
  const dispatch = useDispatch();
  const { loading, startLoading, stopLoading } = useLoading();
  const [banks, setBanks] = useState<BankDto[]>([]);

  const getBanks = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() => BankRestControllerService.getAllBanksUsingGet());
      stopLoading();
      setBanks(data);
      dispatch(fetchListOfBanksSuccess(data));
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    getBanks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    loading,
    banks,
  };
};

export default useGetBanks;
