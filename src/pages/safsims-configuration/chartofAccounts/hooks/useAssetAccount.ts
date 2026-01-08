import { Notify } from '@flexisaf/flexibull2';
import {
  AssetBankAccountControllerService,
  CreateAssetBankAccountRequest,
  UpdateAssetBankAccountRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAssetAccountCreate = () => {
  const [loading, setLoading] = useState(false);

  const addAssetAccount = useCallback(
    async (id: string, request: CreateAssetBankAccountRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          AssetBankAccountControllerService.addBankAccountUsingPost({ categoryId: id, request }),
        );
        callback?.();
        Notify('Account added successfully.', { status: 'success' });
        return { success: true };
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    addAssetAccount,
  };
};

export const useAssetAccountUpdate = () => {
  const [loading, setLoading] = useState(false);

  const editAssetAccount = useCallback(
    async (id: string, request: UpdateAssetBankAccountRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          AssetBankAccountControllerService.updateBankAccountUsingPut({ id, request }),
        );
        callback?.();
        Notify('Account updated successfully.', { status: 'success' });
        return { success: true };
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    editAssetAccount,
  };
};

export const useAssetAccountDelete = () => {
  const [loading, setLoading] = useState(false);

  const deleteAssetAccount = useCallback(async (id: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        AssetBankAccountControllerService.deleteBankAccountUsingDelete({ id }),
      );
      callback?.();
      Notify('Asset account deleted successfully.', { status: 'success' });
      return { success: true };
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    deleteAssetAccount,
  };
};
