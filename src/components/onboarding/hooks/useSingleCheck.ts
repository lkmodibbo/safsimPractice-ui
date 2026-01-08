import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { select_super_admin } from 'redux/privileges/selectors';
import { selectOnboarded } from 'redux/users/selectors';
import { OnboardingStepsEnum } from '../StepsInfo';
import { useOnboarding } from './useOnboarding';

interface IProps {
  step: OnboardingStepsEnum;
}

const useSingleCheck = ({ step }: IProps) => {
  const { Steps } = useOnboarding();
  const superAdmin = useSelector(select_super_admin);
  const onboarded = useSelector(selectOnboarded);
  const gradingStepStatus = Steps.find((item) => item.name === step)?.status;
  const onboardCheck = superAdmin ? (onboarded ? true : gradingStepStatus) : true;
  const [initialRun, setInitialRun] = useState<boolean>(false);
  const callback = () => setInitialRun(false);

  useEffect(() => {
    if (!onboardCheck) {
      setInitialRun(true);
    }
  }, [onboardCheck]);

  return {
    initialRun,
    setInitialRun,
    callback,
  };
};

export default useSingleCheck;
