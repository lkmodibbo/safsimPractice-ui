import { Box, Button, Text } from '@flexisaf/flexibull2';
import Icon from 'assets/Icon.svg';
import Sims from 'assets/simsOrb.svg';
import { Theme } from 'config/theme';
import { useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const BannerWrapper = styled.div`
  background-color: #e9f0f4;
  position: ${(props) => (props.position ? props.position : 'relative')};
  width: 100vw;
  display: ${(props) => (props.display ? props.display : 'flex')};
  justify-content: center;
  /* height: 90px; */
  padding: 20px 16px;
  z-index: 999;
`;

const BannerContent = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const TopBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  const HeaderOne = useBreakpointValue({ base: Theme.Paragraph, md: Theme.H6 });
  const Desc = useBreakpointValue({ base: Theme.Small, md: Theme.Paragraph });
  const infoDisplay = useBreakpointValue({ base: 'none', md: 'block' });
  const height = useBreakpointValue({ base: 18, md: 25 });
  const btnHeight = useBreakpointValue({ base: 40, md: 50 });

  return (
    <BannerWrapper display={isVisible ? 'flex' : 'none'}>
      <Box>
        <BannerContent>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <Box style={{ display: 'flex', gap: '5px', paddingRight: '10px' }}>
                  <Box>
                    <img src={Sims} />
                  </Box>
                  <Box pad="0 10px">
                    <Text block bold size={HeaderOne}>
                      SAFSIMS now available
                    </Text>
                    <Text size={Desc}>Get the SAFSIMS app on your android phone</Text>
                  </Box>
                </Box>
              ) : (
                <>
                  <Box>
                    <img src={Sims} />
                  </Box>
                  <Box pad="0 10px">
                    <Text block bold size={HeaderOne}>
                      SAFSIMS now available
                    </Text>
                    <Text size={Desc}>Get the SAFSIMS app on your android phone</Text>
                  </Box>
                </>
              );
            }}
          </Media>
          <Box>
            <a target="_blank" href="https://play.google.com/store/apps/details?id=com.safsims">
              <Button
                height={btnHeight}
                color={Theme.PrimaryWhite}
                style={{ border: `1px solid ${Theme.PrimaryFontColor}` }}
              >
                <Box display="flex" style={{ alignItems: 'center' }}>
                  <img src={Icon} height={height} />
                  <Box margin="0 0 0 10px">
                    <Text
                      uppercase
                      color={Theme.PrimaryFontColor}
                      size={Theme.Small}
                      // style={{ display: infoDisplay }}
                    >
                      Available on
                    </Text>
                    <Text
                      block
                      color={Theme.PrimaryFontColor}
                      size={HeaderOne}
                      style={{ fontWeight: '600' }}
                    >
                      Play store
                    </Text>
                  </Box>
                </Box>
              </Button>
            </a>
          </Box>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <>
                  <Box style={{ position: 'absolute', right: '0' }}>
                    <Button
                      pale
                      color="rgba(0, 0, 0, 0)"
                      fontColor={Theme.PrimaryGrey}
                      onClick={() => setIsVisible(false)}
                      icon={<span className="saf-close-circle" style={{ fontSize: Theme.H4 }} />}
                    ></Button>
                  </Box>
                </>
              ) : (
                <>
                  <Box style={{ position: 'absolute', right: '20px' }}>
                    <Button
                      pale
                      color="rgba(0, 0, 0, 0)"
                      fontColor={Theme.PrimaryGrey}
                      onClick={() => setIsVisible(false)}
                      icon={<span className="saf-close-circle" style={{ fontSize: Theme.H4 }} />}
                    ></Button>
                  </Box>
                </>
              );
            }}
          </Media>
        </BannerContent>
      </Box>
    </BannerWrapper>
  );
};

export default TopBanner;
