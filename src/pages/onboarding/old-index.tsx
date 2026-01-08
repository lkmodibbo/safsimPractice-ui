import { Box } from '@flexisaf/flexibull2';
import safsims_logo from 'assets/safsims.svg';
import { useNavigate } from 'react-router-dom';
import OnboardingClassArm from './components/ClassArm';
import OnboardingClassLevel from './components/ClassLevel';
import PrivacyPolicy from './components/PrivacyPolicy';
import OnboardingClassSession from './components/SessionTerm';
import TermsConditions from './components/TermsConditions';
import WelcomePage from './components/Welcome';
import useOnboarding, { OnboardingStepEnum } from './hooks/useOnboarding';

const Onboarding = () => {
  const { activeStep, handleNextClick, handlePrevClick } = useOnboarding();
  const navigate = useNavigate();

  const renderComponent = () => {
    switch (activeStep) {
      case OnboardingStepEnum.CLASS_LEVEL:
        return <OnboardingClassLevel {...props} />;
      case OnboardingStepEnum.CLASS_ARM:
        return <OnboardingClassArm {...props} />;
      case OnboardingStepEnum.CLASS_SESSION:
        return <OnboardingClassSession {...props} />;
      case OnboardingStepEnum.TERMS_CONDITION:
        return <TermsConditions {...props} />;
      case OnboardingStepEnum.PRIVACY_POLICY:
        return <PrivacyPolicy {...props} />;
      case OnboardingStepEnum.WELCOME:
        return <WelcomePage />;

      default:
        return <></>;
    }
  };

  const props = {
    handleNextClick,
    handlePrevClick,
  };

  return (
    <Box
      relative
      pad="20px 0"
      style={{ overflow: 'auto', textAlign: 'center', backgroundColor: '#fff' }}
      maxHeight="100vh"
      height="100vh"
    >
      <img src={safsims_logo} height={30} />

      <Box margin="1% auto" align="center">
        <Box>{renderComponent()}</Box>
      </Box>
    </Box>
  );
};

export default Onboarding;
