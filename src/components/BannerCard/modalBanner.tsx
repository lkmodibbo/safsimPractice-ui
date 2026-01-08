import { Box, Button, Modal, ModalBody, ModalClose, Spacer, Text } from '@flexisaf/flexibull2';
import Icon from 'assets/Icon.svg';
import Hands from 'assets/hands.svg';
import Logo from 'assets/safsims.svg';
import { Theme } from 'config/theme';
import { useState } from 'react';

const ModalBanner = () => {
  const [open, setOpen] = useState(true);

  return (
    <Modal open={open}>
      <ModalBody width="500px">
        <ModalClose onClick={() => setOpen(false)} style={{ marginTop: '5px' }}>
          {' '}
          &times;{' '}
        </ModalClose>
        <Box round="high" background="{Theme.PrimaryWhite}" pad="30px" align="center">
          <Box margin="-75px 0 0">
            <img src={Hands} />
          </Box>

          <Box align="center" margin="20px 0">
            <img src={Logo} alt="" />
            <Spacer space={30} />
            <Box>
              <Text bold block size={Theme.H6}>
                SAFSIMS now available
              </Text>
              <Spacer />
              <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
                Get the SAFSIMS Parent app on your android phone, <br />
                search the store with <b>SAFSIMS Parent</b>
              </Text>
              <Spacer space={20} />
              <a target="_blank" href="https://play.google.com/store/apps/details?id=com.safsims">
                <Button
                  height={50}
                  color={Theme.PrimaryWhite}
                  style={{ border: `1px solid ${Theme.PrimaryFontColor}` }}
                >
                  <Box display="flex" align="left" style={{ alignItems: 'center' }}>
                    <img src={Icon} height={30} />
                    <Box margin="0 0 0 10px">
                      <Text uppercase block color={Theme.PrimaryFontColor} size={Theme.Small}>
                        Available on
                      </Text>
                      <Text
                        color={Theme.PrimaryFontColor}
                        size={Theme.H6}
                        style={{ fontWeight: '600' }}
                      >
                        Play store
                      </Text>
                    </Box>
                  </Box>
                </Button>
              </a>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default ModalBanner;
