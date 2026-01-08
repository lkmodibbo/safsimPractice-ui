import { Notify } from '@flexisaf/flexibull2';
import { BankAccountRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useBankVerify = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const handleVerification = async (bankCode: string, acctNumber: string, callback: () => void) => {
    const params = {
      bankCode: bankCode,
      accountNumber: acctNumber,
    };
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        BankAccountRestControllerService.validateBankAccountUsingGet(params),
      );
      setLoading(false);
      if (data) callback();
      else Notify('Bank account does not exist.', { status: 'error' });
    } catch (error) {
      const case400 = { code: 400, message: 'Bank account does not exist.' };
      handleError(error, case400);
      setLoading(false);
      return false;
    }
  };

  return {
    handleVerification,
    verifyLoading: loading,
  };
};

export default useBankVerify;
