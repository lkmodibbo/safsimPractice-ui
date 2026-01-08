import { Notify } from '@flexisaf/flexibull2';
import { AssignSupervisorRequest, ClassLevelRestControllerService } from 'generated';
import { useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useLevelSignature = (callback?: () => void) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { loading, startLoading, stopLoading } = useLoading();

  const uploadClassLevelSignature = async (classLevelId: string, signature, staffId: string) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ClassLevelRestControllerService.uploadClassLevelSignatureUsingPost({
          classLevelId,
          signature,
          staffId,
          xTenantId: school_id,
        }),
      );
      stopLoading();
      Notify('Class Level Signature uploaded successfully', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const assignClassLevelSupervisor = ({ class_level_id, staff_id }: AssignSupervisorRequest) => {
    setIsLoading(true);
    try {
      const payload = { class_level_id, staff_id };
      apiWrapper(() =>
        ClassLevelRestControllerService.assignSupervisorUsingPost({ request: payload }),
      ).then(() => {
        setIsLoading(false);
        Notify('Class Level supervisor assigned successfully', { status: 'success' });
      });
    } catch (error) {
      setIsLoading(false);
      handleError(error);
    }
  };

  return {
    uploader: loading,
    loadingSupervisor: isLoading,
    uploadClassLevelSignature,
    assignClassLevelSupervisor,
  };
};

export default useLevelSignature;
