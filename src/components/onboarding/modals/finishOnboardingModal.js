import { Box, Button, Modal, ModalBody, Spacer, Text } from '@flexisaf/flexibull2';
import Stars from 'assets/5-stars.svg';
import welcomeBG from 'assets/welcomeBg.png';
import { Theme } from 'config/theme';
import { useDispatch, useSelector } from 'react-redux';
import { handleFinishModal, handleShowWelcomTour } from 'redux/users/actions';
import { selectFinishModal } from 'redux/users/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const FinishOnboardingModal = () => {
  const dispatch = useDispatch();

  const open = useSelector(selectFinishModal);

  const welcomeWidth = useBreakpointValue({ base: '90%', md: '30vw' });

  const handleClose = () => {
    dispatch(handleFinishModal(false));
    dispatch(handleShowWelcomTour(true));
  };

  return (
    <Modal open={open}>
      <ModalBody width={welcomeWidth}>
        <Box round="high" background={Theme.PrimaryWhite}>
          <Box
            height="280px"
            style={{
              backgroundImage: `url(${welcomeBG})`,
              backgroundSize: 'cover',
              borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
              position: 'relative',
            }}
          >
            <Text
              color={Theme.PrimaryWhite}
              size={Theme.Small}
              style={{
                position: 'absolute',
                padding: '5px 10px',
                backgroundColor: Theme.PrimaryFontColor,
                top: '10px',
                left: '10px',
              }}
            >
              {' '}
              made by{' '}
              <Text uppercase style={{ fontFamily: 'Roboto Mono' }}>
                {' '}
                Flexisaf{' '}
              </Text>{' '}
            </Text>

            <Text
              color={Theme.PrimaryWhite}
              size={Theme.H3}
              style={{
                position: 'absolute',
                padding: '5px 10px',
                top: '40%',
                left: '20%',
              }}
            >
              {' '}
              Welcome to{' '}
              <Text uppercase style={{ fontFamily: 'Roboto Mono' }}>
                {' '}
                Safsims{' '}
              </Text>{' '}
            </Text>
          </Box>
          <Box align="center" pad="30px">
            <Box>
              <img src={Stars} />
              <Text block style={{ fontWeight: '500' }}>
                Our 5 stars SIMS hero
              </Text>
            </Box>
            <Spacer space={20} />
            <Text size={Theme.Paragraph} style={{ lineHeight: '24px' }}>
              Congratulations, you have successfully completed you basic setup, now let’s give you a
              quick tour guide on how to navigate the system and get you ready for the full benefits
              of SAFSIMS. Click <b>Next</b> to continue
            </Text>
            <Box margin="40px 0 0" display="flex" style={{ justifyContent: 'space-between' }}>
              <Button
                onClick={() => dispatch(handleFinishModal(false))}
                pale
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
              >
                {' '}
                Skip
              </Button>
              <Button color={Theme.PrimaryColor} onClick={handleClose}>
                {' '}
                Next
              </Button>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default FinishOnboardingModal;
