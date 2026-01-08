import { Box, Button, Grid, Modal, ModalBody } from '@flexisaf/flexibull2';
import { useState } from 'react';

import Bowser from 'bowser';

const ANDROID_GUIDE_URL =
  'https://support.safsims.com/support/solutions/articles/67000711661-how-to-install-safsims-on-your-android-phone';

const SAFARI_GUIDE_URL =
  'https://support.safsims.com/support/solutions/articles/67000711821-how-to-install-safsims-on-your-iphone';

const OPEN_URL_ARRAY = [
  '/login',
  '/safstar-signup',
  '/student-login',
  '/send-reset-link',
  '/confirm',
  '/404',
];

const BrowserCheckModal = () => {
  const [openModal, setOpenModal] = useState(true);
  const closeModal = () => setOpenModal(false);

  const isMobileView = 450 > window.innerWidth;

  const browserDetails = Bowser.getParser(window.navigator.userAgent);
  const { parsedResult } = browserDetails;
  const { browser, os } = parsedResult;

  const isValidBrowser =
    browser?.name === 'Chrome' ||
    (browser?.name === 'Safari' && isMobileView) ||
    browser?.name === 'MSIE'; // Needs to be updated to consider all the order versions of browsers.
  // const isValidVersion = browserDetails.satisfies({ chrome: '>84.01.1322' });

  const isNotOpenURL = !(
    OPEN_URL_ARRAY.findIndex((index) => index === window?.location?.pathname) > -1
  );

  return (
    <Modal onClose={closeModal} open={isValidBrowser && openModal && isMobileView && isNotOpenURL}>
      <ModalBody
        bgColor="#fff"
        width="75vw"
        style={{
          boxShadow: '#4e399212 -4px 0px 20px 10px',
        }}
      >
        <Box pad="0 30px 30px 30px">
          <Box margin="20px 0 30px">
            <>
              <b>Hello there,</b>
              <p>You can install SAFSIMS on your device for easier access.</p>
            </>
          </Box>

          <Grid
            default={isValidBrowser ? '1fr 1fr' : '1fr'}
            md={isValidBrowser ? '1fr 1fr' : '1fr'}
            sm={isValidBrowser ? '1fr 1fr' : '1fr'}
          >
            <Button pale color="transparent" fontColor="#cc" onClick={closeModal}>
              Dismiss
            </Button>
            {isValidBrowser && (
              <a
                href={os?.name === 'iOS' ? SAFARI_GUIDE_URL : ANDROID_GUIDE_URL}
                target="_blank"
                rel="noreferrer"
              >
                <Button block onClick={closeModal}>
                  Install
                </Button>
              </a>
            )}
          </Grid>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default BrowserCheckModal;
