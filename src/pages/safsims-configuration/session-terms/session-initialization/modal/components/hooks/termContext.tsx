import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectModules } from 'redux/plans/selectors';
import { IAllExistingTerm } from '../../..';
import { ITermContext } from '../interfaces';
import { useImportSettings } from './useImportSettings';

export enum TermContextActions {
  TERM_DATE = 'TERM_DATE',
  CLASS_INFORMATION = 'CLASS_INFORMATION',
  GRADING_FORMAT = 'GRADING_FORMAT',
  ASSESSMENT_FORMAT = 'ASSESSMENT_FORMAT',
  EARLY_YEARS = 'EARLY_YEARS',
  RATINGS = 'RATINGS',
  SKILL_GROUP = 'SKILL_GROUP',
  SKILL_RATING = 'SKILL_RATING',
  COMPLETE = 'COMPLETE',
}

const TermContext = createContext<ITermContext>(null!);

export const useTermContext = () => {
  return useContext(TermContext);
};

interface IProps {
  children: React.ReactNode;
  activeTerm: IAllExistingTerm;
  setAsCurrent: () => void;
  currentTermLoading: boolean;
}

export const TermProvider = ({
  children,
  activeTerm,
  setAsCurrent,
  currentTermLoading,
}: IProps) => {
  const [term, setTerm] = useState<IAllExistingTerm>(activeTerm);

  useEffect(() => {
    setTerm(activeTerm);
  }, [activeTerm]);

  const modules = useSelector(selectModules);
  const moduleList = modules?.modules
    ?.filter((t) => t?.selected)
    .map((x) => {
      if (x?.name === 'ACADEMICS') {
        return [
          TermContextActions.RATINGS,
          TermContextActions.SKILL_RATING,
          TermContextActions.SKILL_GROUP,
          TermContextActions.EARLY_YEARS,
          TermContextActions.ASSESSMENT_FORMAT,
          TermContextActions.GRADING_FORMAT,
        ];
      }
    })
    ?.flat();

  const filteredArr = Object.keys(TermContextActions).filter((x) => moduleList?.includes(x));

  const selectedModules = ['TERM_DATE', 'CLASS_INFORMATION', ...filteredArr, 'COMPLETE'];

  let TermContextActionsArr = useMemo(
    () => ['TERM_DATE', 'CLASS_INFORMATION', ...filteredArr, 'COMPLETE'],
    [filteredArr],
  );

  const [activeStage, setActiveStage] = useState<number>(0);
  const [activeState, setActiveState] = useState(TermContextActionsArr[0]);
  const [showNextButton, setShowNextButton] = useState<boolean>(true);
  const [showBackButton, setShowBackButton] = useState<boolean>(false);
  const [showNextStageButton, setShowNextStageButton] = useState<boolean>(false);
  const [showSetCurrentTerm, setShowSetCurrentTerm] = useState<boolean>(false);
  const [isCurrentTermDataImport, setCurrentTermDataImport] = useState<boolean>(false);
  const [isLastStage, setLastStage] = useState<boolean>(false);
  const [dateRangeSettings, setDateRangeSettings] = useState<IAllExistingTerm>(term);

  const [status, setStatus] = useState({ loading: true });

  const [previousSettingsLoading, setPSLoading] = useState<boolean>(false);
  const [dateRangeStatus, setDateRangeStatus] = useState({
    loading: true,
    success: false,
  });
  const [retry, setRetry] = useState<boolean>(false);

  const startTermInitialization = () => {
    setShowNextStageButton(true);
    setShowNextButton(false);
    setShowBackButton(false);
    setShowSetCurrentTerm(true);
  };

  const importedData = useImportSettings({ term });

  const importPreviousSettings = () => {
    setPSLoading(true);
    setShowBackButton(false);
    setShowNextButton(false);
    setShowNextStageButton(true);
    setCurrentTermDataImport(true);
    importedData.termPayload = dateRangeSettings;
    startTermInitialization();
    setPSLoading(false);
  };

  useEffect(() => {
    setDateRangeSettings(activeTerm);
  }, [activeTerm]);

  useEffect(() => {
    const i = TermContextActionsArr.length - 2;
    if (activeState === TermContextActionsArr[i]) setShowNextButton(false);
    else setShowNextButton(true);
    if (activeState !== TermContextActionsArr[0]) setShowBackButton(true);
    else setShowBackButton(false);
  }, [activeState, TermContextActionsArr]);

  useEffect(() => {
    if (isLastStage) {
      setShowSetCurrentTerm(true);
    }
  }, [isLastStage]);

  const goToNextStage = () => {
    if (!isLastStage) {
      setActiveStage((prev) => prev + 1);
    }
  };

  const goToNext = () => {
    const x = TermContextActionsArr.indexOf(activeState);
    const y = TermContextActionsArr.length - 1;
    if (x !== y) {
      setActiveState(TermContextActionsArr[x + 1]);
    }
  };

  const goBack = () => {
    const x = TermContextActionsArr.indexOf(activeState);
    const y = 0;
    if (x !== y) {
      setActiveState(TermContextActionsArr[x - 1]);
    }
  };

  const onLastStage = () => {
    setLastStage(true);
  };

  const resetContext = () => {
    TermContextActionsArr = Object.keys(TermContextActions);
    setActiveState(TermContextActionsArr[0]);
    setActiveStage(0);
    setShowNextStageButton(false);
    setLastStage(false);
    setShowNextButton(true);
    setShowBackButton(false);
    setDateRangeSettings(term);

    importedData.resetImport();
    setRetry(false);
  };

  return (
    <TermContext.Provider
      value={{
        activeStage,
        activeState,
        isLastStage,
        isCurrentTermDataImport,
        setActiveState,
        showNextStageButton,
        showSetCurrentTerm,
        showBackButton,
        showNextButton,
        goToNextStage,
        goToNext,
        goBack,
        onLastStage,
        dateRangeSettings,
        setDateRangeSettings,

        status,
        startTermInitialization,
        resetContext,
        setAsCurrent,
        currentTermLoading,
        retry,
        importPreviousSettings,
        previousSettingsLoading,
        selectedModules,
      }}
    >
      {children}
    </TermContext.Provider>
  );
};
