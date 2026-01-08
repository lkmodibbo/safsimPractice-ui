import {
  CreateLessonPlanCommentRequest,
  LessonPlanDtoRes,
  LessonPlanRestControllerService,
  LessonPlanTemplateDto,
  LessonPlanTemplateRestControllerService,
  OpenAPI,
  StaffDto,
  StaffRestControllerService,
} from 'generated';

import { Notify } from '@flexisaf/flexibull2';

import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { request } from 'generated/core/request';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type MyPlansType = {
  id: string;
  creatorId?: string;
  subjectId?: string;
  weekId?: string;
  armId?: string;
  classLevelId?: string;
};

export const useMyLessonPlanGet = ({ id, subjectId, weekId, armId, classLevelId }: MyPlansType) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<LessonPlanDtoRes[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);
  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchAllMyLessonPlan = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = {
        offset,
        limit,
        search: debouncedSearchText,
        id,
        creatorId: id,
        subjectId: subjectId,
        weekId: weekId,
        armId: armId,
        classLevelId: classLevelId,
      };
      const data = await apiWrapper(() =>
        LessonPlanRestControllerService.filterLessonPlansByCreatorUsingGet(queryParams),
      );
      setLoading(false);
      setContent(data?.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, debouncedSearchText, id, subjectId, weekId, armId, classLevelId, setPageable]);

  useEffect(() => {
    fetchAllMyLessonPlan();
  }, [fetchAllMyLessonPlan, fetch, debouncedSearchText]);

  const reset = useCallback(() => {
    setOffset(0);
    setSearchText('');
    refetch();
  }, [setOffset, setSearchText]);

  // useEffect(() => {
  //   setOffset(0);
  //   setSearchText('');
  // }, [subjectId, weekId, armId, classLevelId, reset]);

  return {
    loadingMyLessonPlan: loading,
    myLessonPlanContent: content,
    setOffset,
    setLimit,
    limit,
    totalElements,
    totalPages,
    numberOfElements,
    lastPage,
    firstPage,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    refetch,
    reset,
  };
};

export const useSingleLessonPlanConfig = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<LessonPlanTemplateDto>({});

  const fetchSingleLessonPlanConfig = useCallback(async (classLevelId: string) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        LessonPlanTemplateRestControllerService.getByClassLevelUsingGet({
          classLevelId: classLevelId,
        }),
      );
      setContent(response);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setContent({});
      setLoading(false);
      handleError(error);

      return { success: false, error };
    }
  }, []);

  return {
    loadingLessonPlan: loading,
    lessonPlanConfig: content,
    fetchSingleLessonPlanConfig,
  };
};

export const useLessonPlanPost = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<LessonPlanDtoRes>({});

  const createLessonPlan = useCallback(async (payload: any) => {
    setLoading(true);
    try {
      const response = await apiWrapper(
        () =>
          request(OpenAPI, {
            method: 'POST',
            url: '/lesson-plan',
            body: payload,
            errors: {
              401: `Unauthorized`,
              403: `Forbidden`,
              404: `Not Found`,
            },
          }),
        // LessonPlanRestControllerService.createLessonPlanUsingPost({ files: sample_form }),
      );

      setContent(response as LessonPlanDtoRes);
      setLoading(false);
      return { success: true, response: response as LessonPlanDtoRes };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingCreate: loading,
    responseContent: content,
    createLessonPlan,
  };
};

export const useLessonPlanPut = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<LessonPlanDtoRes>({});

  const editLessonPlan = useCallback(async (payload: any) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        request(OpenAPI, {
          method: 'POST',
          url: '/lesson-plan/update',
          body: payload,
          errors: {
            401: `Unauthorized`,
            403: `Forbidden`,
            404: `Not Found`,
          },
        }),
      );

      setContent(response as LessonPlanDtoRes);
      setLoading(false);
      return { success: true, response: response as LessonPlanDtoRes };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  const editLessonPlanReviwer = useCallback(
    async (payload: { id: string; newReviewerId?: string | undefined }) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          LessonPlanRestControllerService.updateLessonPlanReviewerUsingPut(payload),
        );
        setLoading(false);
        Notify('New Reviewer is saved successfully', { status: 'success' });
        return { success: true };
      } catch (error) {
        setLoading(false);
        handleError(error);
        return { success: false, error };
      }
    },
    [],
  );

  return {
    loadingEdit: loading,
    content: content,
    editLessonPlan,
    editLessonPlanReviwer,
  };
};

export const useAllStaffGet = ({ paginated = true }: { paginated?: boolean }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<StaffDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);
  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchAllStaff = useCallback(async () => {
    setLoading(true);
    try {
      const pageLimit = paginated ? limit : -1;
      const queryParams = {
        offset,
        limit: pageLimit,
        search: debouncedSearchText,
      };
      const data = await apiWrapper(() =>
        StaffRestControllerService.getAllStaffUsingGet(queryParams),
      );
      setLoading(false);
      setContent(data.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, paginated, limit, debouncedSearchText, setPageable]);

  useEffect(() => {
    fetchAllStaff();
  }, [fetchAllStaff, fetch, debouncedSearchText]);

  const reset = () => {
    setOffset(0);
    setSearchText('');
    refetch();
  };

  return {
    loadingStaff: loading,
    staffContent: content,
    setOffset,
    setLimit,
    limit,
    totalElements,
    totalPages,
    numberOfElements,
    lastPage,
    firstPage,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    refetch,
    reset,
  };
};

export const useLessonPlanCommentPut = () => {
  const [loading, setLoading] = useState(false);

  const saveComment = useCallback(
    async (payload: { id: string; request: CreateLessonPlanCommentRequest }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          LessonPlanRestControllerService?.addCommentUsingPut(payload),
        );
        Notify('Comment saved successfully', { status: 'success' });
        setLoading(false);
        return { success: true, response };
      } catch (error) {
        setLoading(false);
        handleError(error);
        return { success: false, error };
      }
    },
    [],
  );
  return {
    loading,
    saveComment,
  };
};
