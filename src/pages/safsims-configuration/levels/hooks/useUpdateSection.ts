import { Notify } from '@flexisaf/flexibull2';
import { SectionDto, SectionRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateSection = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateLevelSection = async (payload: SectionDto, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        SectionRestControllerService.updateUsingPut6({
          sectionDto: payload,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Class level section updated successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    updateLevelSection,
    loading,
  };
};

export default useUpdateSection;
