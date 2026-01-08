import {
  CognitiveSkillRestControllerService,
  SkillConfiguration,
  SkillRatingResponse,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useSkillGroupsGet = ({ termId }) => {
  const [loadingSkillsGroup, setLoadingSkillsGroup] = useState<boolean>(false);
  const [levelSkillGroups, setLevelSkillGroups] = useState<SkillConfiguration[]>([]);
  const [levelSkillRatings, setLevelSkillRatings] = useState<SkillRatingResponse[]>([]);

  const fetchSkillGroups = useCallback(async () => {
    setLoadingSkillsGroup(true);
    try {
      const data = await apiWrapper(() =>
        CognitiveSkillRestControllerService.getSkillGroupConfigurationUsingGet({
          termId,
        }),
      );
      setLevelSkillGroups(data?.skill_configurations || []);
      setLoadingSkillsGroup(false);
    } catch (error) {
      handleError(error);
      setLoadingSkillsGroup(false);
    }
  }, [termId]);

  const fetchSkillRatings = useCallback(async () => {
    try {
      const data = await apiWrapper(() =>
        CognitiveSkillRestControllerService.getSkillRatingsUsingGet({
          termId,
        }),
      );
      setLevelSkillRatings(data || []);
    } catch (error) {
      handleError(error);
    }
  }, [termId]);

  useEffect(() => {
    fetchSkillGroups();
    fetchSkillRatings();
  }, [fetchSkillGroups, fetchSkillRatings]);

  return {
    loadingSkillsGroup,
    levelSkillGroups,
    fetchSkillGroups,
    levelSkillRatings,
    fetchSkillRatings,
  };
};

export default useSkillGroupsGet;
