import { Theme } from 'config/theme';
import { useEffect } from 'react';
import Joyride, { STATUS } from 'react-joyride';
import { useDispatch, useSelector } from 'react-redux';
import { SetRun, setDisableNext } from 'redux/users/actions';
import { selectCurrentOnboardingStep, selectOnboarded, selectRun } from 'redux/users/selectors';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';
import { OnboardingStepsEnum } from './StepsInfo';
import { useOnboarding } from './hooks/useOnboarding';

interface IProps {
  steps?: any;
  initialRun?: boolean;
  callback?: () => void;
}

const JoyrideComponent = ({ steps, initialRun = false, callback }: IProps) => {
  const run = useSelector(selectRun);
  const onboarded = useSelector(selectOnboarded);

  useEffect(() => {
    if (onboarded) {
      dispatch(SetRun(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dispatch = useDispatch();
  const currentStep = useSelector(selectCurrentOnboardingStep);

  const { updateDisabledStep } = useOnboarding();

  const updateOnboardingStep = async (payload) => {
    try {
      const response = await httpClient.put(`/onboarding`, payload);
      dispatch(setDisableNext(false));
    } catch (error) {
      handleError(error);
    }
  };

  const handleJoyrideCallback = (data) => {
    const { status, type } = data;
    const finishedStatuses = [STATUS.FINISHED, STATUS.SKIPPED];
    if (finishedStatuses.includes(status)) {
      dispatch(SetRun(false));
      if (currentStep?.name === OnboardingStepsEnum.CLASS_ARM) {
        updateDisabledStep({ onboarding_step: OnboardingStepsEnum.CLASS_ARM });
      }
      // if (currentStep?.name === OnboardingStepsEnum.BANK_ACCOUNT) {
      //   updateDisabledStep({ onboarding_step: OnboardingStepsEnum.BANK_ACCOUNT });
      // }
      callback?.();
    }
  };

  return (
    <Joyride
      run={run || initialRun}
      steps={steps}
      continuous
      locale={{ last: 'Finish' }}
      showProgress={false}
      showSkipButton
      callback={handleJoyrideCallback}
      hideCloseButton
      styles={{
        options: {
          arrowColor: '#fafafa',
          backgroundColor: '#fafafa',
          overlayColor: 'rgba(0, 0, 0, 0.4)',
          primaryColor: Theme.PrimaryColor,
          textColor: Theme.PrimaryFontColor,
          width: 300,
          zIndex: 999,
          beaconSize: 26,
        },
      }}
    />
  );
};

export default JoyrideComponent;
