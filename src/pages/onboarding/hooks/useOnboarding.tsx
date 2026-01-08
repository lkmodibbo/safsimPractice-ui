import { useState } from 'react';

export enum OnboardingStepEnum {
  CLASS_LEVEL,
  CLASS_ARM,
  CLASS_SESSION,
  TERMS_CONDITION,
  PRIVACY_POLICY,
  WELCOME,
}

function useOnboarding() {
  const [activeStep, setActiveStep] = useState<any>(OnboardingStepEnum.CLASS_LEVEL);

  const handleNextClick = (callback?: () => void) =>
    setActiveStep((prev: number) => {
      if (prev < 6) return prev + 1;
      else callback?.();
    });

  const handlePrevClick = () => {
    setActiveStep((prev: number) => {
      if (prev > 0) return prev - 1;
    });
  };

  return {
    activeStep,
    setActiveStep,
    handleNextClick,
    handlePrevClick,
  };
}

export default useOnboarding;
