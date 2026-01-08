import { Notify } from '@flexisaf/flexibull2';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import {
  AddSubjectToGroupRequest,
  CreateSubjectGroupRequest,
  SubjectGroupDto,
  SubjectGroupRestControllerService,
  UpdateSubjectGroupRequest,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useSubjectGroup = ({ termId }: { termId: string }) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [subjectGroups, setSubjectGroups] = useState<SubjectGroupDto[] | []>([]);
  const [buttonLoading, setButtonLoading] = useState(false);
  const { fetchSchoolInfo, schoolInfo } = useSchoolInfoGet();
  const { currentTerm } = useCurrentTermGet();

  const isSubjectGrouping = schoolInfo?.basic_school_information_dto?.uses_subject_grouping;

  const fetchListGroup = useCallback(async () => {
    startLoading();

    try {
      const data = await apiWrapper(() =>
        SubjectGroupRestControllerService.getAllUsingGet6({
          termId: termId as string,
        }),
      );
      stopLoading();

      setSubjectGroups(data);
    } catch (error) {
      stopLoading();
      handleError(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termId]);

  const createGroup = async (request: CreateSubjectGroupRequest, callBack: () => void) => {
    setButtonLoading(true);

    try {
      const data = await apiWrapper(() =>
        SubjectGroupRestControllerService.createUsingPost7({ request }),
      );

      Notify('Subjects group added successfully', { status: 'success' });

      setButtonLoading(false);
      callBack();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editGroup = async (request: AddSubjectToGroupRequest, callBack: () => void) => {
    setButtonLoading(true);

    try {
      const data = await apiWrapper(() =>
        SubjectGroupRestControllerService.addSubjectToGroupUsingPost({ request }),
      );

      Notify('Subjects added successfully', { status: 'success' });

      setButtonLoading(false);
      callBack();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editGroupName = async (
    request: UpdateSubjectGroupRequest,
    groupId: string,
    callBack: () => void,
  ) => {
    setButtonLoading(true);

    try {
      const data = await apiWrapper(() =>
        SubjectGroupRestControllerService.updateSubjectGroupUsingPut({ groupId, request }),
      );

      Notify('Group name update successfully', { status: 'success' });

      setButtonLoading(false);
      callBack();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const deleteGroup = async (subjectGroupId: string, callBack: () => void) => {
    setButtonLoading(true);

    try {
      const data = await apiWrapper(() =>
        SubjectGroupRestControllerService.deleteAllUsingDelete({ subjectGroupId }),
      );

      Notify('Subject Group deleted successfully', { status: 'success' });

      setButtonLoading(false);
      callBack();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const toggleSubjectGrouping = async (setActiveTab: (activeTab: number) => void) => {
    try {
      await apiWrapper(() => SubjectGroupRestControllerService.toggleUsesSubjectGroupingUsingPut());
      fetchSchoolInfo();
      if (isSubjectGrouping) {
        setActiveTab(0);
      } else {
        setActiveTab(1);
      }
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    if (typeof termId !== 'undefined') fetchListGroup();
  }, [fetchListGroup, termId]);

  return {
    fetchListGroup,
    createGroup,
    editGroup,
    deleteGroup,
    editGroupName,
    toggleSubjectGrouping,
    subjectGroups,
    loading,
    buttonLoading,
    isSubjectGrouping,
  };
};

export default useSubjectGroup;
