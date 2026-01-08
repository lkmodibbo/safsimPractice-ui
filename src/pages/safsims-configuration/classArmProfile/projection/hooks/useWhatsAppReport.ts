import { Notify } from '@flexisaf/flexibull2';
import {
  StudentProjectionAssessmentRestControllerService,
  StudentProjectionWhatsappPreviewResponse,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useWhatsAppReport = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<StudentProjectionWhatsappPreviewResponse[]>([]);

  const fetchStudentWhatsAppReport = useCallback(
    async (payload: {
      classLevelId: string;
      date: string;
      subjectId: string;
      termId: string;
      armId: string;
      sectionIndex?: number | undefined;
      studentIds?: string[] | undefined;
    }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.getStudentWhatsappMessagePreviewsUsingGet(
            payload,
          ),
        );
        setLoadingFetch(false);
        setContent(response);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        setContent([]);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const postStudentWhatsAppReportToParent = useCallback(
    async (payload: {
      armId: string;
      classLevelId: string;
      date: string;
      subjectId: string;
      termId: string;
      sectionIndex?: number | undefined;
      studentId?: string | undefined;
    }) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.sendWhatsappMessagesToParentsViaTemplateUsingPost(
            payload,
          ),
        );
        setLoadingSave(false);
        Notify('WhatsApp messages are sent successfully', { status: 'success' });
        return { success: true, response };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  return {
    loadingFetch,
    loadingSave,
    studentWhatsAppReport: content,
    fetchStudentWhatsAppReport,
    postStudentWhatsAppReportToParent,
  };
};
