import { Notify } from '@flexisaf/flexibull2';
import useTagManager from 'general-hooks/useTagManager';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchHomePageStart,
  setIsOnboarding,
  setOnboardingInfo,
} from 'redux/configuration/actions';
import { selectIsOnboarding, selectOnboardingInfo } from 'redux/configuration/selector';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectModules } from 'redux/plans/selectors';
import { select_school_director } from 'redux/privileges/selectors';
import {
  SetRun,
  handleFinishModal,
  setCurrentOnboardingStep,
  setDisableNext,
  setEarlyYearsActiveTab,
  setFeesActiveTab,
  setOnboarded,
  setSkillssActiveTab,
  updateAppUserState,
} from 'redux/users/actions';
import {
  selectCurrentOnboardingStep,
  selectCurrentUser,
  selectDisableNext,
} from 'redux/users/selectors';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';
import { OnboardingStepsEnum, OnboardingStepsInfo } from '../StepsInfo';

export const useOnboarding = () => {
  const history = useNavigate();
  const dispatch = useDispatch();
  const { submitPushEvent } = useTagManager();
  const modules = useSelector(selectModules);
  const selectedModules = modules?.modules
    ?.filter((item) => item.selected === true)
    .map((item) => item.name);
  const userSteps = useSelector(selectOnboardingInfo);
  const Steps = userSteps
    .filter((x) => x.module === 'general' || selectedModules?.includes(x.module))
    .sort((a, b) => a.index - b.index);
  const currentStep = useSelector(selectCurrentOnboardingStep);
  const disableNext = useSelector(selectDisableNext);
  const setGetStarted = (val) => dispatch(setIsOnboarding(val));
  const getStarted = useSelector(selectIsOnboarding);
  const incompleteRequiredSteps = Steps?.filter((x) => x.required && !x.status);
  const isDirector = useSelector(select_school_director);
  const currentUser = useSelector(selectCurrentUser);

  const onCloseHalfwayModal = (proceed = false) => {
    if (!proceed) {
      dispatch(setDisableNext(true));
      setGetStarted(false);
      dispatch(setOnboarded(true));
      dispatch(SetRun(false));
      dispatch(
        updateAppUserState({
          isHalfwayModalOpen: false,
        }),
      );
    } else {
      dispatch(
        updateAppUserState({
          isHalfwayModalOpen: false,
        }),
      );
    }
  };

  const [loading, setLoading] = useState(false);

  const showHalfwayModal = () => {
    dispatch(SetRun(false));
    dispatch(setDisableNext(true));
    setGetStarted(false);
    dispatch(updateAppUserState({ isHalfwayModalOpen: true }));
  };

  const switchTabs = (tabName) => {
    if (tabName === 'ITEM_LIST') {
      dispatch(setFeesActiveTab(1));
    } else if (tabName === 'INVOICE_TEMPLATE') {
      dispatch(setFeesActiveTab(0));
    } else if (tabName === 'EARLY_YEARS_ASSESSMENT') {
      dispatch(setEarlyYearsActiveTab(0));
    } else if (tabName === 'EARLY_YEARS_RATING') {
      dispatch(setEarlyYearsActiveTab(1));
    } else if (tabName === 'SKILL') {
      dispatch(setSkillssActiveTab(0));
    } else if (tabName === 'SKILL_RATING') {
      dispatch(setSkillssActiveTab(1));
    }
  };

  const commenceOnboarding = () => {
    dispatch(setOnboarded(false));
    dispatch(SetRun(true));
    dispatch(setDisableNext(true));
    setGetStarted(true);
    dispatch(setCurrentOnboardingStep(OnboardingStepsInfo[0]));
  };

  const checkOnboardingStatus = ({ skip, callback }: { skip?: boolean; callback?: () => void }) => {
    const status = Steps.filter((x) => !x.status);

    if (status.length === 0) {
      dispatch(setOnboarded(true));
      callback?.();
    } else {
      if (Steps.length === status.length) {
        dispatch(setOnboarded(false));
        commenceOnboarding();
        history('/school-information');
      } else {
        dispatch(setOnboarded(false));
        setGetStarted(true);
        dispatch(SetRun(true));
        const currentStep = Steps?.filter((x) => !x.status).sort((a, b) => a.index - b.index)[0];
        const currentStatus = currentStep.status ? false : true;
        dispatch(setCurrentOnboardingStep(currentStep));
        switchTabs(currentStep?.name);
        if (currentStep?.name === OnboardingStepsEnum.CLASS_ARM) {
          dispatch(setDisableNext(false));
        } else {
          dispatch(setDisableNext(currentStatus));
        }
        history(currentStep?.path);
      }
    }
  };

  const [getHelp, setGetHelp] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const firstElement = OnboardingStepsInfo[0];
  const lastElement = OnboardingStepsInfo[OnboardingStepsInfo.length - 1];

  const updateOnboardingSteps = async (payload) => {
    try {
      setLoading(true);
      const callback = payload.callback;
      delete payload.callback;
      const response = await httpClient.put(`/onboarding`, payload);
      callback();
      Notify('Onboarding step completed successfully', {
        position: 'top-right',
      });
      setLoading(false);
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  };

  const updateDisabledStep = async (payload) => {
    try {
      await httpClient.put(`/onboarding`, payload);
      const newSteps = userSteps.map((x) => ({
        ...x,
        status: x.name.toLowerCase() === payload.onboarding_step.toLowerCase() ? true : x.status,
      }));
      dispatch(setOnboardingInfo(newSteps));
      dispatch(setDisableNext(false));
      dispatch(fetchHomePageStart());
    } catch (error) {
      handleError(error);
    }
  };

  const CheckIfFromOnboarding = (title) => {
    const step = Steps.find((x) => x.name.toLowerCase() === title.toLowerCase());
    const status = Steps.filter((x) => !x.status);
    if (step?.status) {
      return;
    } else {
      const callback = () => {
        // Add code to check if it is the last of the compulsory steps here.
        dispatch(setDisableNext(false));
        const newSteps = userSteps.map((x) => ({
          ...x,
          status: x.name.toLowerCase() === title.toLowerCase() ? true : x.status,
        }));
        dispatch(setOnboardingInfo(newSteps));
        dispatch(fetchHomePageStart());
      };
      updateOnboardingSteps({
        onboarding_step: title,
        callback,
      });
    }
  };

  const handleNext = () => {
    const status = Steps.find((x) => !x.status);
    if (status) {
      const currIndex = Steps.findIndex((item) => item.name === currentStep.name);
      const nextStep = Steps[currIndex + 1] ? Steps[currIndex + 1] : status;
      switchTabs(nextStep?.name);
      dispatch(SetRun(true));
      dispatch(setCurrentOnboardingStep(nextStep));
      if (nextStep?.name === OnboardingStepsEnum.CLASS_ARM) {
        dispatch(setDisableNext(false));
        updateDisabledStep({ onboarding_step: nextStep?.name });
      } else if (nextStep?.status) {
        dispatch(setDisableNext(false));
      } else dispatch(setDisableNext(true));
      submitPushEvent(`New_School_Onboarding_Step${currIndex + 1}`, 'ONBOARDING');
      history(nextStep?.path);
    } else {
      dispatch(SetRun(false));
      dispatch(setOnboarded(true));
      dispatch(handleFinishModal(true));
      dispatch(handleFeedBackAction(true));
      submitPushEvent('New_School_Onboarding_Completed', 'ONBOARDING');
      history('/dashboard');
    }
  };

  const handlePrevious = () => {
    const status = Steps.find((x) => x.status);
    const currIndex = Steps.findIndex((item) => item.name === currentStep.name);
    const prevStep = Steps[currIndex - 1] ? Steps[currIndex - 1] : status;
    switchTabs(prevStep?.name);
    dispatch(SetRun(false));
    dispatch(setCurrentOnboardingStep(prevStep));
    if (status) {
      dispatch(setDisableNext(false));
    }
    history(prevStep?.path);
  };

  return {
    checkOnboardingStatus,
    commenceOnboarding,
    getHelp,
    setGetHelp,
    currentStep,
    disableNext,
    handleNext,
    handlePrevious,
    lastElement,
    firstElement,
    switchTabs,
    getStarted,
    setGetStarted,
    isFinished,
    setIsFinished,
    CheckIfFromOnboarding,
    loading,
    Steps,
    updateDisabledStep,
    incompleteRequiredSteps,
    onCloseHalfwayModal,
    selectedModules,
  };
};
