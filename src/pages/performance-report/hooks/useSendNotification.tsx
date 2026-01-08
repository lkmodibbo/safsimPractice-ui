import {
  AcademicProfileAssessmentNotificationRequest,
  AcademicProfileAssessmentRestControllerService,
  MonthlyProjectionNotificationRequest,
  ProjectionCommentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

import { Notify } from '@flexisaf/flexibull2';

export const useSendNotification = () => {
  const [loading, setLoading] = useState(false);

  const postAcademicProfileNotification = useCallback(
    async (payload: AcademicProfileAssessmentNotificationRequest) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          AcademicProfileAssessmentRestControllerService.sendProfileAssessmentNotificationUsingPost(
            { request: payload },
          ),
        );
        setLoading(false);
        Notify('Notifcation has been sent successfully.');
        return { success: true, response };
      } catch (err) {
        handleError(err);
        setLoading(false);
        return { success: false };
      }
    },
    [],
  );

  const postMonthlyReportNotification = useCallback(
    async (payload: MonthlyProjectionNotificationRequest) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          ProjectionCommentRestControllerService.sendNotificationUsingPost({ request: payload }),
        );
        setLoading(false);
        Notify('Notifcation has been sent successfully.');
        return { success: true, response };
      } catch (err) {
        handleError(err);
        setLoading(false);
        return { success: false };
      }
    },
    [],
  );

  return {
    loadingSave: loading,
    postAcademicProfileNotification,
    postMonthlyReportNotification,
  };
};
