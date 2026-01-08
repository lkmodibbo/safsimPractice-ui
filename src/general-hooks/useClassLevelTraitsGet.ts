import {
  StudentEarlyYearsReportResponse,
  StudentResultRestControllerService,
  TraitAndDefinitions,
  TraitGroupResponse,
  TraitRatingAndDefinitions,
  TraitRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { handleClassLevelTraits } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useClassLevelTraitsGet = ({ armId, classLevelId, termId }, allowFetchTraits) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState<boolean>(false);
  const [classLevelTraits, setClassLevelTraits] = useState<TraitAndDefinitions[]>([]);
  const [classLevelTraitsRating, setClassLevelTraitsRating] = useState<
    TraitRatingAndDefinitions | undefined
  >({});
  const [classLevelTraitsGroups, setClassLevelTraitsGroups] = useState<TraitGroupResponse[]>([]);
  const [bulkStudentsData, setBulkStudentsData] = useState<StudentEarlyYearsReportResponse[]>([]);
  const [traitGroup, setTraitGroup] = useState<{ label: string; value: string } | null>(null);

  const fetchClassLevelTraits = useCallback(
    async (traitGroupId) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          TraitRestControllerService.getClassLevelTraitConfigurationUsingGet({
            classLevelId,
            termId,
            traitGroupId,
          }),
        );
        setClassLevelTraits(data?.trait_and_definitions || []);
        setClassLevelTraitsRating(data?.trait_rating_and_definitions);
        dispatch(handleClassLevelTraits(data?.trait_and_definitions));
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [classLevelId, dispatch, termId],
  );

  const fetchStudentsTraits = useCallback(
    async (traitGroupId?: string) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentResultRestControllerService.getStudentsEarlyYearsReportsUsingGet({
            armId,
            classLevelId,
            termId,
            includeUnapproved: true,
            traitGroupId,
          }),
        );
        setBulkStudentsData(data);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [armId, classLevelId, termId],
  );

  const fetchClassLevelTraitsGroups = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        TraitRestControllerService.getClassLevelTraitGroupsUsingGet({
          armId,
          classLevelId,
          termId,
        }),
      );
      setClassLevelTraitsGroups(data?.trait_groups || []);
      if (data?.trait_groups?.length) {
        if (allowFetchTraits) fetchClassLevelTraits(data?.trait_groups[0]?.id);
        setTraitGroup({
          label: data?.trait_groups[0]?.group_name || '',
          value: data?.trait_groups[0]?.id || '',
        });
      }

      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [allowFetchTraits, armId, classLevelId, fetchClassLevelTraits, termId]);

  useEffect(() => {
    fetchClassLevelTraitsGroups();
  }, [fetchClassLevelTraitsGroups]);

  return {
    loadingClassLevelTraits: loading,
    fetchClassLevelTraits,
    fetchStudentsTraits,
    classLevelTraitsGroups,
    classLevelTraits,
    classLevelTraitsRating,
    traitGroup,
    bulkStudentsData,
    setTraitGroup,
  };
};

export default useClassLevelTraitsGet;
