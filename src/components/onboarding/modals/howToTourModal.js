import { Box, Button, Modal, ModalBody, Spacer, Text } from '@flexisaf/flexibull2';
import welcomeBG from 'assets/welcomeBg.png';
import { Theme } from 'config/theme';
import { useDispatch, useSelector } from 'react-redux';
import { select_school_admin } from 'redux/privileges/selectors';
import { handleShowHowToTour } from 'redux/users/actions';
import { selectShowHowToModal } from 'redux/users/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const HowToTourModal = () => {
  const dispatch = useDispatch();

  const open = useSelector(selectShowHowToModal);
  const schoolAdmin = useSelector(select_school_admin);

  const welcomeWidth = useBreakpointValue({ base: '90%', md: '30vw' });

  const handleClose = () => {
    dispatch(handleShowHowToTour(true, false));
  };

  const messageHeader = schoolAdmin
    ? 'Discover the New Lesson Plan Feature on'
    : 'Streamline attendance with';
  const message = schoolAdmin
    ? 'Easily setup your lesson plan templates, weeks and due dates for your teachers to start creating lesson plans.'
    : 'Be a SMART teacher and save time with our easy-to-use attendance feature! Simply follow these steps to get started.';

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
                top: '30%',
                left: '10%',
              }}
            >
              {messageHeader}
              <Text uppercase style={{ fontFamily: 'Roboto Mono' }}>
                {' '}
                Safsims{' '}
              </Text>{' '}
            </Text>
          </Box>
          <Box align="center" pad="30px">
            <Spacer space={20} />
            <Text size="16px" style={{ lineHeight: '24px' }}>
              {message}{' '}
              {!schoolAdmin && (
                <span>
                  Click <b>Next</b> to continue
                </span>
              )}
            </Text>
            <Box margin="40px 0 0" display="flex" style={{ justifyContent: 'space-between' }}>
              <Button
                onClick={() => dispatch(handleShowHowToTour(false, false))}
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

export default HowToTourModal;
