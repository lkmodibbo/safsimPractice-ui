import { Box, Button, Spacer, Text } from '@flexisaf/flexibull2';
import Get_started from 'assets/take-off-onboarding.svg';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import Confetti from 'react-confetti';
import { useNavigate } from 'react-router-dom';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const WelcomePage = () => {
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  const size = useBreakpointValue({ base: '140px', md: '200px' });
  const navigate = useNavigate();
  const [confetti, setConfetti] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setConfetti(false);
    }, 5000);
  });

  return (
    <Box relative pad="30px" style={{ overflow: 'hidden' }} maxHeight="90vh" height="90vh">
      <Box margin="7% auto" width={width} align="center" style={{ zIndex: '10' }}>
        <Confetti recycle={confetti} tweenDuration={1000} numberOfPieces={119} />
        <Box align="center">{<img src={Get_started} height={size} />}</Box>
        <Spacer space="30px" />
        <Text block bold size="22px">
          Congratulations, we’re all set to go
        </Text>
        <Spacer />
        <Text block>
          Hold on for a couple of minutes while we finish up some background work, you will be
          redirected to your account shortly.
        </Text>
        <Spacer space="20px" />
        <Box align="center">
          <Button
            onClick={() => navigate('/dashboard')}
            color={Theme.PrimaryColor}
            fontColor="#fff"
            bold
            width={150}
            height={45}
          >
            Continue
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default WelcomePage;
