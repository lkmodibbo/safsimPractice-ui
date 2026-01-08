import { Notify } from '@flexisaf/flexibull2';
import { PromotionCriteriaRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type PromotionCriteriaPayloadProps = {
  class_level_id: string | undefined;
  term_id: string | undefined;
};

const usePromotionCriteria = ({ classLevelData, currentTerm }) => {
  const [editLoading, setEditLoading] = useState<boolean>(false);
  const [promotionCriteria, setPromotionCriteria] = useState({} as Record<string, any>);

  const [activateSubjects, setActivateSubjects] = useState(
    promotionCriteria?.promotion_criteria?.use_min_pass_subjects || false,
  );
  const [activateAverage, setActivateAverage] = useState(
    promotionCriteria?.promotion_criteria?.use_min_average_score || false,
  );
  const [activateGrade, setActivateGrade] = useState(
    promotionCriteria?.promotion_criteria?.use_min_subject_grade || false,
  );
  const [activateTrialSubjects, setActivateTrialSubjects] = useState(
    promotionCriteria?.promotion_on_trial_criteria?.use_min_pass_subjects || false,
  );

  const [activateTrialAverage, setActivateTrialAverage] = useState(
    promotionCriteria?.promotion_on_trial_criteria?.use_min_average_score || false,
  );

  const [activateTrialGrade, setActivateTrialGrade] = useState(
    promotionCriteria?.promotion_on_trial_criteria?.use_min_subject_grade || false,
  );

  const [subjectIds, setSubjectIds] = useState<string[]>(
    promotionCriteria?.promotion_subject_ids || [],
  );

  const [trialSubjectIds, setTrialSubjectIds] = useState<string[]>(
    promotionCriteria?.promotion_on_trial_subject_ids || [],
  );

  useEffect(() => {
    setSubjectIds(promotionCriteria?.promotion_subject_ids);
    setTrialSubjectIds(promotionCriteria?.promotion_on_trial_subject_ids);
    setActivateSubjects(promotionCriteria?.promotion_criteria?.use_min_pass_subjects);
    setActivateAverage(promotionCriteria?.promotion_criteria?.use_min_average_score);
    setActivateGrade(promotionCriteria?.promotion_criteria?.use_min_subject_grade);
    setActivateTrialSubjects(promotionCriteria?.promotion_on_trial_criteria?.use_min_pass_subjects);
    setActivateTrialAverage(promotionCriteria?.promotion_on_trial_criteria?.use_min_average_score);
    setActivateTrialGrade(promotionCriteria?.promotion_on_trial_criteria?.use_min_subject_grade);
  }, [promotionCriteria]);

  const handleSubjectIds = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      setSubjectIds([...(subjectIds || []), id]);
    } else {
      const removeId = subjectIds.filter((item) => {
        return item !== id;
      });
      setSubjectIds(removeId);
    }
  };

  const handleTrialSubjectIds = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      setTrialSubjectIds([...(trialSubjectIds || []), id]);
    } else {
      const removeId = trialSubjectIds?.filter((item) => {
        return item !== id;
      });
      setTrialSubjectIds(removeId);
    }
  };

  const getPromotionCriteria = useCallback(async (payload: PromotionCriteriaPayloadProps) => {
    try {
      const data = await apiWrapper(() =>
        PromotionCriteriaRestControllerService.getPromotionCriteriaUsingGet({
          classLevelId: payload.class_level_id as string,
          termId: payload.term_id as string,
        }),
      );
      setPromotionCriteria(data);
    } catch (error) {
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (classLevelData?.id && currentTerm && !classLevelData?.early_years) {
      getPromotionCriteria({
        term_id: currentTerm,
        class_level_id: classLevelData?.id,
      });
    }
  }, [currentTerm, getPromotionCriteria, classLevelData]);

  const editPromotionCriteria = async (payload) => {
    try {
      setEditLoading(true);
      await apiWrapper(() =>
        PromotionCriteriaRestControllerService.savePromotionCriteriaUsingPut({
          request: payload,
        }),
      );
      Notify('Promotion criteria updated successfully', {
        position: 'top-right',
      });
      setEditLoading(false);
    } catch (error) {
      handleError(error);
      setEditLoading(false);
    }
  };

  return {
    editPromotionCriteria,
    editLoading,
    promotionCriteria,
    activateSubjects,
    setActivateSubjects,
    activateAverage,
    setActivateAverage,
    activateGrade,
    setActivateGrade,
    activateTrialSubjects,
    setActivateTrialSubjects,
    activateTrialAverage,
    setActivateTrialAverage,
    activateTrialGrade,
    setActivateTrialGrade,
    subjectIds,
    setSubjectIds,
    trialSubjectIds,
    setTrialSubjectIds,
    handleSubjectIds,
    handleTrialSubjectIds,
  };
};

export default usePromotionCriteria;
