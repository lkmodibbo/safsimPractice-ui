import { Notify } from '@flexisaf/flexibull2';
import {
  CreateSubjectTraitRequest,
  SubjectTraitDto,
  SubjectTraitGroupDto,
  SubjectTraitRestControllerService,
  UpdateSubjectTraitRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useSubjectTraits = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [groupInfo, setGroupInfo] = useState<SubjectTraitGroupDto | null>(null);
  const [saved, setSaved] = useState<boolean>(false);
  const [traitGroups, setTraitGroups] = useState<SubjectTraitGroupDto[] | []>([]);
  const [subjectTraits, setSubjectTraits] = useState<SubjectTraitDto[] | null>(null);
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebounce(searchText, 300);

  const fetchAllSubjectTraitGroups = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SubjectTraitRestControllerService.searchSubjectTraitGroupsUsingGet({
          search: debouncedSearchText,
        }),
      );
      setTraitGroups(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [debouncedSearchText]);

  const fetchSubjectTrait = async (selectedSubject) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SubjectTraitRestControllerService.filterSubjectTraitsUsingGet({
          subjectId: selectedSubject.subjectId,
          subjectTraitGroupId: selectedSubject.subjectGroupId,
          classLevelId: selectedSubject.classLevelId,
          search: selectedSubject.search,
        }),
      );

      setSubjectTraits(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const createGroupName = async (groupData) => {
    try {
      const data = await apiWrapper(() =>
        SubjectTraitRestControllerService.createSubjectTraitGroupUsingPost({ request: groupData }),
      );
      setGroupInfo(data);
      setSaved(true);
    } catch (error) {
      handleError(error);
    }
  };

  const editGroupName = async (groupData, callback?: () => void) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        SubjectTraitRestControllerService.updateSubjectTraitGroupUsingPut({
          request: groupData,
        }),
      );
      setGroupInfo(data);
      Notify('Trait group name edited successfully.', { status: 'success' });
      callback?.();
      setButtonLoading(false);
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const createSubjectTrait = async (
    subjectTraitData: CreateSubjectTraitRequest,
    callback?: () => void,
  ) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        SubjectTraitRestControllerService.createSubjectTraitUsingPost({
          request: subjectTraitData,
        }),
      );
      Notify('Subject trait created successfully.', { status: 'success' });
      callback?.();
      setButtonLoading(false);
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editSubjectTrait = async (
    subjectTraitData: UpdateSubjectTraitRequest,
    callback?: () => void,
  ) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        SubjectTraitRestControllerService.updateSubjectTraitUsingPut({
          request: subjectTraitData,
        }),
      );
      Notify('Subject trait edited successfully.', { status: 'success' });
      callback?.();
      setButtonLoading(false);
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const deleteSubjectTraitGroup = async (groupId, callback?: () => void) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        SubjectTraitRestControllerService.deleteSubjectTraitGroupUsingDelete({
          subjectTraitGroupId: groupId,
        }),
      );
      setButtonLoading(false);
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const deleteSubjectTrait = async (traitId, callback?: () => void) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        SubjectTraitRestControllerService.deleteSubjectTraitUsingDelete({
          subjectTraitId: traitId,
        }),
      );
      setButtonLoading(false);
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  return {
    createGroupName,
    groupInfo,
    saved,
    setGroupInfo,
    setSaved,
    traitGroups,
    loading,
    fetchAllSubjectTraitGroups,
    createSubjectTrait,
    editSubjectTrait,
    buttonLoading,
    setSearchText,
    debouncedSearchText,
    fetchSubjectTrait,
    subjectTraits,
    deleteSubjectTraitGroup,
    deleteSubjectTrait,
    editGroupName,
  };
};

export default useSubjectTraits;
