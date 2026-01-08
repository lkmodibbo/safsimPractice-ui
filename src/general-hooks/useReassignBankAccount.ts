import { Notify } from '@flexisaf/flexibull2';
import { ReassignBankAccountRequest } from 'generated/models/ReassignBankAccountRequest';
import { BankAccountRestControllerService } from 'generated/services/BankAccountRestControllerService';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

/**
 * Hook for reassigning bank accounts to different class levels
 * @returns Methods and state for bank account reassignment
 */
const useReassignBankAccount = () => {
  const [loading, setLoading] = useState<boolean>(false);

  /**
   * Reassign bank account to a different class level
   * @param data Bank account data to reassign
   * @param onSuccess Callback to run after successful reassignment
   */
  const reassignBankAccount = useCallback(
    async (data: ReassignBankAccountRequest, onSuccess?: () => void) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          BankAccountRestControllerService.reassignBankAccountUsingPut({
            request: data,
          }),
        );

        Notify('Bank account reassigned successfully', {
          status: 'success',
        });

        if (onSuccess) {
          onSuccess();
        }
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    reassignBankAccount,
  };
};

export default useReassignBankAccount;
