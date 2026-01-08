import { Notify } from '@flexisaf/flexibull2';
import { CreateSectionRequest, SectionRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateSection = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const createLevelSection = async (payload: CreateSectionRequest, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        SectionRestControllerService.createUsingPost6({
          request: payload,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Class level section created successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    createLevelSection,
    loading,
  };
};

export default useCreateSection;
