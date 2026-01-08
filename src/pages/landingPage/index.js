import { Avatar, Box, Button, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import wlogo from 'assets/logo-white.png';
import placeholder from 'assets/safkid.jpg';
import { Theme as SiteTheme, Theme, setSiteTheme } from 'config/theme';
import { lighten, transparentize } from 'polished';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { connect, useDispatch } from 'react-redux';
import 'react-responsive-carousel/lib/styles/carousel.min.css'; // requires a loader
import { setOnboarded } from 'redux/users/actions';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';

import { fetchHomePageStart } from 'redux/configuration/actions';
import { selectDataLoading, selectSchoolInfo } from 'redux/configuration/selector';
import { school_id } from 'utils/constants';

import { useNavigate } from 'react-router-dom';
import { logoutUser } from 'redux/users/actions';

const Header = styled(Box)`
  height: 120px;
  display: flex;
  align-items: center;

  @media (max-width: 660px) {
    & .school_name,
    .sys_name {
      display: none;
    }
  }
`;

const Wrapper = styled(Box)`
  width: 80%;
  padding: 0 20px;
  overflow: hidden;

  @media (max-width: 660px) {
    width: 95%;
  }
`;

const Body = styled.div`
  position: relative;
  width: 100vw;
  overflow: hidden;
  min-height: 100vh;
  &::after {
    content: '';
    width: 700px;
    height: 700px;
    border: ${(props) => `1px solid ${transparentize(0.6, props.Theme.PrimaryColor)}`};
    border-radius: 100% 50px 100% 100%;
    position: absolute;
    top: -100px;
    right: -100px;
  }
  &::before {
    content: '';
    width: 700px;
    height: 700px;
    border: ${(props) => `1px solid ${transparentize(0.6, props.Theme.PrimaryColor)}`};
    border-radius: 100% 50px 100% 100%;
    position: absolute;
    top: 150px;
    right: 150px;
  }
`;

const Banner = styled.div`
  height: 550px;
  width: 550px;
  border: ${(props) => `1px solid ${transparentize(0.6, props.Theme.PrimaryColor)}`};
  border-radius: 100% 50px 100% 100%;
  background-color: #fff;
  background: url(${placeholder}) no-repeat;
  background-size: cover;
  background-position: center;
  position: relative;
  top: 80px;
  right: -150px;

  @media (max-width: 480px) {
    height: 312px;
    width: 312px;
    margin: 20px auto 0;
    right: -60px;
    position: relative;
  }
`;

const Bgpattern = styled.div`
  position: relative;

  &::after {
    content: '';
    width: 550px;
    height: 550px;
    border: ${(props) => `1px solid ${transparentize(0.6, props.Theme.PrimaryRed)}`};
    border-radius: 100% 50px 100% 100%;
    position: absolute;
    top: 0;
    left: 100px;
  }
  &::before {
    content: '';
    width: 550px;
    height: 550px;
    border: ${(props) => `1px solid ${transparentize(0.6, props.Theme.PrimaryOrange)}`};
    border-radius: 100% 50px 100% 100%;
    position: absolute;
    top: 100px;
    left: -100px;
  }
`;

const SliderSection = styled.div`
  position: relative;
  width: 100vw;
  background: transparent;
  margin: 40px 0 0;
  padding: 100px 0 0 0;
  z-index: 1;

  & .slider {
    background: #f7f9fc;
    /* box-shadow: 0 6px 30px rgba(43, 43, 43, .15); */
    padding: 60px 80px;
    height: 400px;
    z-index: 1;
    border-radius: 10px;
    margin: 0 auto -140px;
    width: 70%;
  }
`;

const CustomSlider = styled.div`
  /* padding: 40px; */
  line-height: initial;

  & p {
    padding: 5px 0;
    font-size: 14px;
  }

  & a {
    color: #dc532a;
    margin: 10px 0 15px 0;
    text-decoration: none;
    font-weight: 500;
    font-size: 14px;

    & :hover {
      text-decoration: none;
    }
  }

  & .carousel .slider {
    background: transparent;
    height: auto;
  }

  & .carousel .control-dots {
    top: 200px;
    padding: 5px;
    position: relative;
    z-index: 2;
  }

  & .carousel .control-dots .dot {
    background-color: #717171;
    box-shadow: none;
    width: 1em;
    height: 1em;
    border-radius: 50px;
  }

  & .carousel .control-dots .dot.selected {
    background-color: ${(props) => props.Theme.PrimaryColor};
  }
`;

const Footer = styled(Box)`
  /* background-color: ${(props) => lighten(0.45, SiteTheme.PrimaryColor)}; */
  /* padding: 200px 0 60px 0; */
  background-color: ${Theme.PrimaryFontColor};
  padding: 60px 0;
  position: relative;

  @media (max-width: 660px) {
    padding: 60px 0 60px 0;
  }
`;

const LandingPage = ({ fetchSchoolConfig, schoolInfo = {}, dataLoading, logout }) => {
  const photo = schoolInfo?.basic_school_information_dto?.logo;
  const history = useNavigate();

  const [Theme, setTheme] = useState(SiteTheme);
  const dispatch = useDispatch();

  useEffect(() => {
    fetchSchoolConfig(school_id);
    dispatch(setOnboarded(false));
  }, []);

  useEffect(() => {
    if (schoolInfo?.basic_school_information_dto?.color) {
      setSiteTheme(schoolInfo.basic_school_information_dto.color);
      setTheme({ ...Theme, PrimaryColor: schoolInfo.basic_school_information_dto.color });
    }
  }, [schoolInfo]);

  return (
    <Box width="100vw" background="#fff">
      <Body Theme={Theme}>
        <Header>
          <Wrapper centered>
            <Grid default="repeat(2, 1fr)" sm="1fr 1fr">
              <Box display="flex" vAlign>
                <Box>
                  <Avatar
                    src={photo}
                    size="60px"
                    name={schoolInfo?.basic_school_information_dto?.school_name || '--/ --'}
                    round
                  />
                </Box>
                <Box>
                  <Text
                    block
                    bold
                    size="18px"
                    style={{ margin: '0 0 0 10px' }}
                    className="school_name"
                  >
                    {schoolInfo?.basic_school_information_dto?.school_name}
                  </Text>
                  <Text block style={{ margin: '12px 0 0 10px' }} className="sys_name">
                    {schoolInfo?.basic_school_information_dto?.motto}
                  </Text>
                </Box>
              </Box>
              <Box align="right">
                <Button color={Theme.PrimaryColor} width={92} onClick={() => history('/login')}>
                  <Text>Login</Text>
                </Button>
              </Box>
            </Grid>
          </Wrapper>
        </Header>
        <Wrapper centered>
          <Box margin="20px auto">
            <Grid default="1.5fr 2fr" sm="1fr" alignItems="center">
              <Box>
                <Media query="(max-width: 480px)">
                  {(matches) => {
                    return matches ? (
                      <Box margin="100px 0 0">
                        <Text block bold size="2rem">
                          Online school <br /> management system
                        </Text>
                        <Spacer space={30} />
                        <Text style={{ lineHeight: '30px', fontWeight: 'light' }}>
                          All you need to setup and manage the day to day activities of your school
                          / institution made easy, simple and fast
                        </Text>
                      </Box>
                    ) : (
                      <>
                        <Text block bold size="3rem">
                          Online school <br /> management system
                        </Text>
                        <Spacer space={30} />
                        <Text style={{ lineHeight: '30px', fontWeight: 'light' }} size="14px">
                          All you need to setup and manage the day to day <br /> activities of your
                          school / institution made easy, simple <br /> and fast
                        </Text>
                      </>
                    );
                  }}
                </Media>
                {/* <Text block bold size="3rem">
                  Online school <br /> management system
                </Text>
                <Spacer space={30} />
                <Text style={{ lineHeight: '30px', fontWeight: 'light' }} size="14px">
                  All you need to setup and manage the day to day <br /> activities of your school /
                  institution made easy, simple <br /> and fast
                </Text> */}
                <Spacer space={30} />
                <Button
                  color={Theme.PrimaryColor}
                  height={48}
                  width={200}
                  onClick={() => history('/login')}
                >
                  <Text>Login into your account</Text>
                </Button>
              </Box>

              <Box align="right">
                <Banner Theme={Theme} />
              </Box>
            </Grid>
          </Box>
        </Wrapper>
        {/* <Bgpattern /> */}
        {/* slider */}
        {/* <SliderSection>
                    <Wrapper centered>
                        <div className="slider">
                            <Box align="center">
                                <Text block size="25px">Did you <span className="underline underline--rule">know</span> that</Text>
                            </Box>
                            <CustomSlider>
                                <Carousel showStatus={false} showThumbs={false} showArrows={false} axis="horizontal" dynamicHeight={true}>
                                    <div style={{ height: '200px' }}>
                                        <Text size="14px" style={{ lineHeight: '30px' }}>
                                            With SAFSIMS, you can create your own invoice template as many as possible to suit whatever payment <br /> structure you need and they can always be updated at any point.
                                        </Text>
                                    </div>
                                    <div style={{ height: '200px' }}>
                                        <Text size="14px" style={{ lineHeight: '30px' }}>
                                            With SAFSIMS, all your configuration settings links are grouped together in one place for faster and <br />easier navigation  not just that, we have created fast links to get you from <br />one point to another.
                                        </Text>
                                    </div>
                                    <div style={{ height: '200px' }}>
                                        <Text size="14px" style={{ lineHeight: '30px' }}>
                                            With SAFSIMS, we have brought together the access, approval and view of students results into a <br /> simple and more modern view with faster access with all necessary <br />and virtal information.
                                        </Text>
                                    </div>
                                </Carousel>
                            </CustomSlider>
                        </div>
                    </Wrapper>
                </SliderSection> */}
        {/* footer */}
        <Footer>
          <Wrapper centered>
            <Grid default="max-content auto max-content" sm="1fr" alignItems="center">
              <Box>
                <img src={wlogo} alt="SAFSIMS Logo" width="200px" />
              </Box>
              <Box />
              <Box>
                <Text block style={{ padding: '15px' }}>
                  {' '}
                  Follow us on{' '}
                </Text>
                <a
                  href="http://www.facebook.com/flexisaf"
                  target="_blank"
                  style={{
                    margin: '0 10px 0',
                    borderRight: '1px solid #B0CCF7',
                    padding: '0 10px 0 0',
                  }}
                >
                  <i className="saf-facebook" style={{ color: '#1778F2', fontSize: '16px' }} />{' '}
                  <span style={{ color: '#FFF' }}> Facebook </span>
                </a>
                <a
                  href="http://www.youtube.com/flexisaf"
                  target="_blank"
                  style={{
                    margin: '0 10px 0',
                    borderRight: '1px solid #B0CCF7',
                    padding: '0 10px 0 0',
                  }}
                >
                  <i className="saf-youtube-play" style={{ color: '#FF0000', fontSize: '16px' }} />{' '}
                  <span style={{ color: '#FFF' }}> YouTube </span>
                </a>
                <a href="http://www.twitter.com/flexisaf" target="_blank">
                  <i className="saf-twitter" style={{ color: '#009EF7', fontSize: '16px' }} />{' '}
                  <span style={{ color: '#FFF' }}> Twitter </span>
                </a>
              </Box>
            </Grid>
            <Spacer space={30} />
            <Box pad="30px 0 0" style={{ borderTop: '1px solid rgba(255, 255, 255, .1)' }}>
              <Media query="(max-width: 480px)">
                {(matches) => {
                  return matches ? (
                    <Box>
                      <Grid sm="1fr">
                        <Box>
                          <Text color="#FFF">
                            {' '}
                            Copyright © 2022 SAFSIMS product of Flexisaf Edusoft Limited. All rights
                            reserved.{' '}
                          </Text>
                        </Box>
                        <Box>
                          <Text color="#FFF">
                            For support send a mail to{' '}
                            <a
                              href="mailto:support@safsims.com"
                              style={{ color: `${Theme.PrimaryColor}` }}
                            >
                              support@safsims.com
                            </a>
                          </Text>
                        </Box>
                      </Grid>
                    </Box>
                  ) : (
                    <Grid default="repeat(2, 1fr)">
                      <Box>
                        <Text color="#FFF">
                          {' '}
                          Copyright © 2022 SAFSIMS product of Flexisaf Edusoft Limited. All rights
                          reserved.{' '}
                        </Text>
                      </Box>
                      <Box align="right">
                        <Text color="#FFF">
                          For support send a mail to{' '}
                          <a
                            href="mailto:support@safsims.com"
                            style={{ color: `${Theme.PrimaryColor}` }}
                          >
                            support@safsims.com
                          </a>
                        </Text>
                      </Box>
                    </Grid>
                  );
                }}
              </Media>
            </Box>
          </Wrapper>
        </Footer>
      </Body>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  schoolInfo: selectSchoolInfo,
  dataLoading: selectDataLoading,
});

const mapDispatchToProps = (dispatch) => ({
  fetchSchoolConfig: () => dispatch(fetchHomePageStart()),
  logout: () => dispatch(logoutUser()),
});
export default connect(mapStateToProps, mapDispatchToProps)(LandingPage);
