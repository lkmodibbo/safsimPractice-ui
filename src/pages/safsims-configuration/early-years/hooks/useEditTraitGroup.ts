import { Notify } from '@flexisaf/flexibull2';
import { TraitRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useEditTraitGroup = () => {
  const EditTraitAssementGroupName = ({
    trait_group_id,
    trait_group_name,
    callback,
  }: {
    trait_group_id: string;
    trait_group_name: string;
    callback?: () => void;
  }) => {
    const payload = { request: { trait_group_name }, traitGroupId: trait_group_id };
    try {
      apiWrapper(() => TraitRestControllerService.updateTraitGroupUsingPut(payload)).then(() => {
        Notify('Trait Group name updated successfully', { status: 'success' });
        callback?.();
      });
    } catch (err) {
      handleError(err);
    }
  };

  return {
    EditTraitAssementGroupName,
  };
};
