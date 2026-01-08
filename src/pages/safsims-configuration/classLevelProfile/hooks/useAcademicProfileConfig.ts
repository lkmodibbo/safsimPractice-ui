import { Notify } from '@flexisaf/flexibull2';
import {
  AcademicProfileTemplateDto,
  AcademicProfileTemplateLiteResponse,
  AcademicProfileTemplateRestControllerService,
  CreateAcademicProfileTemplateRequest,
  DuplicateAcademicProfileRequest,
  UpdateAcademicProfileTemplateRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAcademicProfileConfig = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [content, setContent] = useState<AcademicProfileTemplateDto | null>(null);
  const [allContent, setAllContent] = useState<AcademicProfileTemplateLiteResponse[]>([]);

  const postAcademicProfileConfig = useCallback(
    async (payload: CreateAcademicProfileTemplateRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          AcademicProfileTemplateRestControllerService.createProfileTemplateUsingPost({
            request: payload,
          }),
        );
        setLoadingSave(false);
        Notify('Templated is successfully saved.');
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setLoadingSave(false);
        return { success: false, response: {} };
      }
    },
    [],
  );

  const putAcademicProfileConfig = useCallback(
    async (payload: UpdateAcademicProfileTemplateRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          AcademicProfileTemplateRestControllerService.updateProfileTemplateUsingPatch({
            request: payload,
          }),
        );
        setLoadingSave(false);
        Notify('Templated is successfully updated.');
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setLoadingSave(false);
        return { success: false, response: {} };
      }
    },
    [],
  );

  const fetchClassLevelAcademicProfileConfig = useCallback(
    async (payload: { classLevelId: string; sessionId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          AcademicProfileTemplateRestControllerService.getClassLevelProfileTemplatesUsingGet(
            payload,
          ),
        );

        setAllContent(response);
        setLoadingFetch(false);
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setLoadingFetch(false);
        setAllContent([]);
        return { success: false };
      }
    },
    [],
  );

  const fetchSingleAcademicProfileConfig = useCallback(async (profileTemplateId: string) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        AcademicProfileTemplateRestControllerService.getProfileTemplateUsingGet({
          profileTemplateId,
        }),
      );

      const sortedTemplate: AcademicProfileTemplateDto = {
        ...response,
        sections: (response?.sections || [])
          ?.sort((a, b) => {
            if ((a?.section_order || 0) > (b?.section_order || 0)) {
              return 1;
            }
            if ((a?.section_order || 0) < (b?.section_order || 0)) {
              return -1;
            }
            return 0;
          })
          ?.map((section) => ({
            ...section,
            questions: (section?.questions || [])
              ?.sort((a, b) => {
                if ((a?.question_order || 0) > (b?.question_order || 0)) {
                  return 1;
                }
                if ((a?.question_order || 0) < (b?.question_order || 0)) {
                  return -1;
                }
                return 0;
              })
              .map((question) => ({
                ...question,
                options: (question?.options || [])?.sort((a, b) => {
                  if ((a?.option_order || 0) > (b?.option_order || 0)) {
                    return 1;
                  }
                  if ((a?.option_order || 0) < (b?.option_order || 0)) {
                    return -1;
                  }
                  return 0;
                }),
              })),
          })),
      };

      setContent(sortedTemplate);
      setLoadingFetch(false);
      return { success: true, response: sortedTemplate };
    } catch (error) {
      handleError(error);
      setLoadingFetch(false);
      setContent(null);
      return { success: false, response: {} };
    }
  }, []);

  const postImportConfig = useCallback(async (payload: DuplicateAcademicProfileRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        AcademicProfileTemplateRestControllerService.duplicateUsingPost({
          request: payload,
        }),
      );
      setLoadingSave(false);
      Notify('Templated is successfully imported.');
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false, response: {} };
    }
  }, []);

  return {
    loadingSave,
    loadingFetch,
    singleAcademicProfile: content,
    allAcademicProfile: allContent,
    postAcademicProfileConfig,
    fetchClassLevelAcademicProfileConfig,
    fetchSingleAcademicProfileConfig,
    putAcademicProfileConfig,
    postImportConfig,
  };
};

export default useAcademicProfileConfig;
