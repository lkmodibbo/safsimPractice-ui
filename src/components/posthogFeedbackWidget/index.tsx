import { useState, Fragment, useEffect, useCallback, useRef } from 'react';
import moment from 'moment';
import { Modal } from '@flexisaf/flexibull2';
import { usePostHog } from 'posthog-js/react';
import { SURVEY_SESSION } from 'utils/constants';
import useIsInViewport from 'utils/useIsInViewport';
import NPSSurvey from './NPSSurvey';
import CSATSurvey from './CSATSurvey';
import { saveToLocalStorage } from 'utils/utils';

let timer: NodeJS.Timeout;

type SurveyType = 'CSAT' | 'NPS';

type PosthogFeedbackWidgetProps = {
  id: string;
  type: SurveyType;
  time_ms?: number;
  stopAutoTimer?: boolean;
  question: string;
};

const PosthogFeedbackWidget = ({
  id,
  type,
  time_ms,
  stopAutoTimer,
  question,
}: PosthogFeedbackWidgetProps) => {
  const [openModal, setOpenModal] = useState<boolean>(false);
  const posthog = usePostHog();

  const checkSurveyEligibility = useCallback(
    (surveyType: SurveyType): boolean => {
      const sessionData = localStorage.getItem(SURVEY_SESSION);
      const parsedData = sessionData ? JSON.parse(sessionData) : {};

      // Check for any survey of the same type shown this month
      const currentMonth = moment().utc().format('YYYY-MM');

      const hasSeenThisMonth = Object.values(parsedData).some(
        (survey: any) =>
          survey.type === surveyType && moment(survey.date).format('YYYY-MM') === currentMonth,
      );

      const hasSeenThisMonthInLocalStorage =
        localStorage.getItem(`survey_${id}_shown_${currentMonth}`) === 'true';

      return !hasSeenThisMonth && !hasSeenThisMonthInLocalStorage;
    },
    [id],
  );

  const onClose = () => {
    setOpenModal(false);
    posthog?.capture('survey dismissed', {
      $survey_id: id,
      $survey_type: type,
    });
  };

  const onSubmit = (value: number) => {
    setOpenModal(false);
    posthog?.capture('survey sent', {
      $survey_id: id,
      $survey_type: type,
      $survey_response: value,
    });

    const sessionData = localStorage.getItem(SURVEY_SESSION);
    const parsedData = sessionData ? JSON.parse(sessionData) : {};
    parsedData[id] = {
      id,
      type,
      date: moment().utc().format(),
    };
    saveToLocalStorage(SURVEY_SESSION, parsedData);

    const currentMonth = moment().utc().format('YYYY-MM');
    localStorage.setItem(`survey_${id}_shown_${currentMonth}`, 'true');
  };

  const onOpen = useCallback(() => {
    if (!checkSurveyEligibility(type)) {
      return;
    }

    setOpenModal(true);
    posthog?.capture('survey shown', {
      $survey_id: id,
    });

    const currentMonth = moment().utc().format('YYYY-MM');
    localStorage.setItem(`survey_${id}_shown_${currentMonth}`, 'true');
  }, [id, type, posthog, checkSurveyEligibility]);

  useEffect(() => {
    if (time_ms && !stopAutoTimer) {
      timer = setTimeout(() => onOpen(), time_ms);
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [time_ms, onOpen, stopAutoTimer]);

  useEffect(() => {
    const currentMonth = moment().utc().format('YYYY-MM');
    const lastSeenMonth = localStorage.getItem('lastSeenMonth');

    if (lastSeenMonth !== currentMonth) {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('survey_') && key.endsWith(`_shown_${lastSeenMonth}`)) {
          localStorage.removeItem(key);
        }
      });

      localStorage.setItem('lastSeenMonth', currentMonth);
    }
  }, []);

  const RenderModal = () => (
    <Fragment>
      <Modal onClose={onClose} open={openModal}>
        {type === 'NPS' ? (
          <NPSSurvey question={question} onClose={onClose} onSubmit={onSubmit} />
        ) : (
          <CSATSurvey question={question} onClose={onClose} onSubmit={onSubmit} />
        )}
      </Modal>
    </Fragment>
  );

  const RenderVisibleFeedback = () => {
    const componentRef = useRef<HTMLDivElement>(null);
    const [oneTime, setOneTime] = useState<boolean>(false);
    const isVisible = useIsInViewport(componentRef);

    useEffect(() => {
      if (!oneTime && isVisible) {
        setOneTime(true);
        timer = setTimeout(() => onOpen(), time_ms);
      }
    }, [isVisible, oneTime]);

    return (
      <div ref={componentRef}>
        <RenderModal />
      </div>
    );
  };

  return {
    onOpenFeedback: onOpen,
    onCloseFeedback: onClose,
    FeedbackModal: RenderModal,
    VisibleFeedbackModal: RenderVisibleFeedback,
  };
};

export default PosthogFeedbackWidget;
