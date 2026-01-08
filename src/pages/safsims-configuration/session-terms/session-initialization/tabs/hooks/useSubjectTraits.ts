import {
  SubjectTraitGroupDto,
  SubjectTraitRatingRestControllerService,
  SubjectTraitRestControllerService,
} from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { ISkillRatingsSetting } from './../../modal/components/interfaces';

const useSubjectTraits = ({ term_id }) => {
  const [loading, setLoading] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [subjectTraitGroups, setSubjectTraitGroups] = useState<SubjectTraitGroupDto[]>([]);
  const [subjectTraitRating, setSubjectTraitRating] = useState<ISkillRatingsSetting[]>([]);
  const [assignedSubjectTraitGroups, setAssignedSubjectTraitGroups] =
    useState<SubjectTraitGroupDto>({});

  const fetchAllSubjectTraitGroups = async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubjectTraitRestControllerService.searchSubjectTraitGroupsUsingGet({ search: '' }),
      );

      setLoading(false);
      setSubjectTraitGroups(response);
    } catch (error) {
      setLoading(false);
    }
  };

  const fetchAssignedSubjectTraitGroups = async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubjectTraitRestControllerService.fetchAssignedSubjectTraitGroupByTermUsingGet({
          termId: term_id,
        }),
      );

      setLoading(false);
      setAssignedSubjectTraitGroups(response);
    } catch (error) {
      setLoading(false);
    }
  };

  const fetchSubjectTraitRating = async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubjectTraitRatingRestControllerService.getSubjectTraitRatingsUsingGet({
          termId: term_id,
        }),
      );

      setLoading(false);
      setSubjectTraitRating(
        // @ts-ignore
        response.map((item) => {
          return {
            id: item?.skill_rating?.id,
            rating_name: item?.skill_rating?.rating_name,
            skill_rating_definitions: item.skill_rating_definitions,
            class_levels: item?.class_levels,
          };
        }),
      );
    } catch (error) {
      setLoading(false);
    }
  };

  const assigningSubjectTraitGroups = async (request) => {
    setButtonLoading(true);
    try {
      const response = await apiWrapper(() =>
        SubjectTraitRestControllerService.assignedSubjectTraitGroupToTermUsingPut({
          request,
        }),
      );

      setButtonLoading(false);
      setAssignedSubjectTraitGroups(response);
    } catch (error) {
      setButtonLoading(false);
    }
  };

  return {
    isLoading: loading,
    subjectTraitGroups,
    buttonLoading,
    assignedSubjectTraitGroups,
    subjectTraitRating,
    assigningSubjectTraitGroups,
    fetchAllSubjectTraitGroups,
    fetchAssignedSubjectTraitGroups,
    fetchSubjectTraitRating,
  };
};

export default useSubjectTraits;
