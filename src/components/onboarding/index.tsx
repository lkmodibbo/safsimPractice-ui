import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  Spacer,
  StatusIndicator,
  Text,
} from '@flexisaf/flexibull2';
import SafTheHelper from 'assets/saf-the-helper.svg';
import SimpleAccordion from 'components/Accordion/SimpleAccordion';
import { Theme } from 'config/theme';
import useTagManager from 'general-hooks/useTagManager';
import { lighten, transparentize } from 'polished';
import { Fragment } from 'react';
import Media from 'react-media';
import { useNavigate } from 'react-router-dom';
import styled, { css } from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import TraitGroup from '../traitCollapsible';
import { useOnboarding } from './hooks/useOnboarding';
import Person from './person';

export const ListItem = styled.li`
  margin: 0 0 15px -20px;
  list-style-type: none;
  position: relative;
  font-size: ${(props) => (props.fontSize ? props.fontSize : '12px')};
  &::before {
    ${(props) =>
      props.status === 'pending' &&
      css`
        content: '';
        /* position: absolute; */
        display: inline-block;
        margin: -5px 10px -5px 0;
        width: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
        height: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
        border: 2px solid ${Theme.PrimaryBorderColor};
        border-radius: 3px;
      `}

    ${(props) =>
      props.status === 'done' &&
      css`
        /* content: '✓'; */
        content: '✓';
        /* position: absolute; */
        display: inline-block;
        margin: -5px 10px -5px 0;
        font-size: 16px;
        color: ${Theme.PrimaryGreen};
      `};

    ${(props) =>
      props.status === 'current' &&
      css`
        content: '◉';
        /* position: absolute; */
        border-radius: 100%;
        display: inline-block;
        margin: -5px 10px -5px 0;
        font-size: 16px;
        color: ${Theme.PrimaryColor};
        /* width: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
                height: ${(props: any) => (props.indicatorSize ? props.indicatorSize : '15px')};
                border: 1px solid ${Theme.PrimaryColor}; */
      `}
  }
`;

const HelperBubble = styled.div`
  background-color: #fff;
  position: absolute;
  width: 380px;
  border-radius: 4px;
  border: 1px solid ${transparentize(0.4, Theme.PrimaryBorderColor)};
  bottom: 230px;
  left: 60px;
  max-height: 366px;
  box-shadow: 0 -1px 30px rgba(122, 133, 153, 0.3);
`;

const StepperIndicator = styled.div`
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: 5px;
  background-color: #fff;
  padding: 15px;
  width: 300px;
  position: relative;

  & .steps {
    position: absolute;
    /* padding: 20px; */
    width: 100%;
    border: 1px solid ${Theme.PrimaryBorderColor};
    border-radius: 5px 5px 0 0;
    left: 0;
    bottom: 18px;
    background-color: #fff;
  }
`;

const OnboardingProcesser = styled.div`
  position: fixed;
  width: 100%;
  bottom: 0;
  left: 0;
  height: 130px;
  background-color: #fff;
  z-index: 1000;
  box-shadow: 0 -1px 30px rgba(122, 133, 153, 0.3);
`;

const CurrentBubble = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 100px;
  border: 1px solid ${Theme.PrimaryColor};
  background-color: ${lighten(0.4, Theme.PrimaryColor)};
  display: inline-block;
  margin-right: 8px;
`;

const Onboarding = () => {
  const { submitPushEvent } = useTagManager();
  const {
    checkOnboardingStatus,
    getHelp,
    setGetHelp,
    currentStep,
    disableNext,
    handleNext,
    firstElement,
    lastElement,
    getStarted,
    setGetStarted,
    CheckIfFromOnboarding,
    loading,
    Steps,
    handlePrevious,
  } = useOnboarding();

  const getCompulsoryItem = (index) => {
    const item = Steps?.find((step) => step.index === index);
    let status;
    if (currentStep?.index === item.index) {
      status = 'current';
    } else if (item?.status) {
      status = 'done';
    } else status = 'pending';
    item.statusString = status;
    return item;
  };

  const returnStatus = (bool) => {
    let status;
    if (bool === 'isCurrent') {
      status = 'current';
    } else if (bool) {
      status = 'done';
    } else status = 'pending';
    return status;
  };

  const history = useNavigate();
  const hasUnfinishedRequiredStep = !!Steps?.find((step) => step.required && !step.status);

  const width = useBreakpointValue({ base: '90%', md: '500px' });
  const bigText = useBreakpointValue({ base: '14px', md: '20px' });
  const smallText = useBreakpointValue({ base: '11px', md: '13px' });
  const smallTextlineHeight = useBreakpointValue({ base: '20px', md: '24px' });
  const helperSize = useBreakpointValue({ base: '80px', md: '130px' });
  const AccordionWidth = useBreakpointValue({ base: '90%', md: '400px' });
  const intro = useBreakpointValue({
    base: 'Hello, I am Ralph and I will be your tour guide to setting up your school’s work space. Click the button below to get started',
    md: 'Hello, I am Ralph thank you for signing up to SAFSIMS. I will be your tour guide to setting up your school’s work space, all through the guide we will get to show you and setup all the needed and necessary configuration to get you going in no time. Click the button below to get started',
  });

  return (
    <Fragment>
      {getStarted ? (
        <Modal open={true} style={{ zIndex: 1100 }}>
          <ModalBody bottom style={{ margin: '0px', height: 'auto', overflowY: 'scroll' }}>
            <Box height="100vh" width="100%">
              <Box background="#fafafa" height="auto" style={{ minHeight: '100vh' }}>
                <Box align="center" pad="45px 0 30px">
                  <img src={SafTheHelper} height={helperSize} />
                </Box>
                <Box align="center">
                  <Box width={width} margin="auto">
                    <Text block bold size={bigText}>
                      {' '}
                      WELCOME TO SAFSIMS{' '}
                    </Text>
                    <Spacer space={20} />
                    <Text size={smallText} style={{ lineHeight: smallTextlineHeight }}>
                      {intro}
                    </Text>
                  </Box>
                </Box>
                <Box width={AccordionWidth} margin="15px auto auto">
                  <SimpleAccordion
                    title="Essential Configuration Steps"
                    defaultOpened={hasUnfinishedRequiredStep}
                  >
                    <ul>
                      <ListItem
                        status={getCompulsoryItem(1)?.statusString}
                        fontSize="10px"
                        indicatorSize="12px"
                      >
                        {getCompulsoryItem(1)?.description}
                      </ListItem>

                      <ListItem
                        status={returnStatus(
                          getCompulsoryItem(2)?.index === currentStep?.index ||
                            getCompulsoryItem(3)?.index === currentStep?.index
                            ? 'isCurrent'
                            : getCompulsoryItem(2)?.status && getCompulsoryItem(3)?.status,
                        )}
                        fontSize="10px"
                        indicatorSize="12px"
                      >
                        Class Configuration (Levels & Arms)
                      </ListItem>

                      <ListItem
                        status={returnStatus(
                          getCompulsoryItem(4)?.index === currentStep?.index
                            ? 'isCurrent'
                            : getCompulsoryItem(4)?.status,
                        )}
                        fontSize="10px"
                        indicatorSize="12px"
                      >
                        Sessions & Terms
                      </ListItem>
                    </ul>
                  </SimpleAccordion>
                </Box>

                <Spacer space={15} />
                <Box align="center" pad="10px 0">
                  <Button
                    onClick={() => {
                      setGetStarted(!getStarted);
                      submitPushEvent('New_School_Onboarding_Started', 'ONBOARDING');
                    }}
                  >
                    Get started
                  </Button>
                  {/* {!hasUnfinishedRequiredStep && (
                    <Button
                      spaceLeft
                      pale
                      onClick={() => {
                        dispatch(setOnboarded(true));
                        dispatch(SetRun(false));
                        history('/user-profile');
                      }}
                    >
                      Skip
                    </Button>
                  )} */}
                </Box>
              </Box>
            </Box>
          </ModalBody>
        </Modal>
      ) : (
        <Media query="(max-width: 480px)">
          {(matches) => {
            return matches ? (
              <OnboardingProcesser>
                <Box pad="20px" display="flex" style={{ alignItems: 'center' }}>
                  <CurrentBubble />
                  <Text block size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                    Steps <b>{Steps.findIndex((item) => item.name === currentStep?.name)}</b>
                  </Text>
                  <Box margin="-50px 0 0 0" style={{ right: '20px', position: 'absolute' }}>
                    <Person style={{ width: '60px', height: '60px' }} />
                    {getHelp ? (
                      <HelperBubble style={{ left: '-230px', width: '280px', bottom: '80px' }}>
                        <Box
                          pad="10px"
                          display="flex"
                          style={{
                            borderBottom: `1px solid ${transparentize(
                              0.4,
                              Theme.PrimaryBorderColor,
                            )}`,
                            alignItems: 'center',
                          }}
                        >
                          <Box width="70%">
                            <Text bold block size="10px" title="configuration name">
                              {currentStep?.description}
                            </Text>
                          </Box>
                          <Box width="30%" align="right">
                            <Text
                              size="14px"
                              color={Theme.PrimaryGrey}
                              style={{ cursor: 'pointer' }}
                            >
                              {' '}
                              &times;{' '}
                            </Text>
                          </Box>
                        </Box>
                        <Box pad="10px" height="auto">
                          <Box>
                            <Text size="10px"> Use the steps below to help guide you </Text>
                          </Box>
                          <ul style={{ marginLeft: '-20px' }}>
                            {currentStep?.text.map((step) => (
                              <li key={step}>
                                {' '}
                                <Text size="10px" color={Theme.PrimaryGrey}>
                                  {' '}
                                  {step}{' '}
                                </Text>
                              </li>
                            ))}
                          </ul>
                        </Box>
                      </HelperBubble>
                    ) : null}
                  </Box>
                </Box>
                <Box pad="20px" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                  <Grid sm="1fr 1fr">
                    {currentStep?.index !== firstElement.index && (
                      <Button
                        pale
                        spaceRight
                        color={Theme.PrimaryFontColor}
                        fontColor={Theme.PrimaryFontColor}
                        style={{ width: '100%' }}
                        onClick={() => handlePrevious()}
                      >
                        Previous
                      </Button>
                    )}
                    <Button spaceRight onClick={() => handleNext()} style={{ width: '100%' }}>
                      Next step
                    </Button>
                  </Grid>
                </Box>
              </OnboardingProcesser>
            ) : (
              <OnboardingProcesser>
                <Box width="90%" margin="2% auto" display="flex">
                  <Box margin="-100px 100px 0 -40px">
                    <Person onClick={() => setGetHelp(!getHelp)} />
                    {getHelp ? (
                      <HelperBubble>
                        <Box
                          pad="10px"
                          display="flex"
                          style={{
                            borderBottom: `1px solid ${transparentize(
                              0.4,
                              Theme.PrimaryBorderColor,
                            )}`,
                            alignItems: 'center',
                          }}
                        >
                          <Box width="70%">
                            <Text bold block size="10px" title="configuration name">
                              {' '}
                              {currentStep?.description}{' '}
                            </Text>
                          </Box>
                          <Box width="30%" align="right">
                            <Text
                              size="14px"
                              color={Theme.PrimaryGrey}
                              style={{ cursor: 'pointer' }}
                              onClick={() => setGetHelp(!getHelp)}
                            >
                              {' '}
                              &times;{' '}
                            </Text>
                          </Box>
                        </Box>
                        <Box pad="10px" height="auto">
                          <Box>
                            <Text size="10px"> Use the steps below to help guide you </Text>
                          </Box>
                          <ul style={{ marginLeft: '-20px' }}>
                            {currentStep?.text.map((step) => (
                              <li key={step}>
                                {' '}
                                <Text size="10px" color={Theme.PrimaryGrey}>
                                  {' '}
                                  {step}{' '}
                                </Text>
                              </li>
                            ))}
                          </ul>
                        </Box>
                      </HelperBubble>
                    ) : null}
                  </Box>
                  <Box>
                    <Grid default="max-content minmax(auto, 450px) auto" gap="46px">
                      <Box>
                        <Text block color={Theme.PrimaryGrey}>
                          Steps{' '}
                          <b>
                            {Steps.findIndex((item) => item.name === currentStep?.name) + 1}/
                            {Steps.length}
                          </b>
                        </Text>
                        <TraitGroup
                          top
                          outerClickClose
                          bodyBgColor="#fff"
                          width="300px"
                          margin="8px 0"
                          headerPad="5px 10px"
                          open={false}
                          title={
                            <Text bold title="configuration name">
                              {currentStep?.description}
                            </Text>
                          }
                        >
                          <Box
                            pad="0 20px 10px 20px"
                            style={{
                              borderBottom: `1px solid ${transparentize(
                                0.4,
                                Theme.PrimaryBorderColor,
                              )}`,
                            }}
                          >
                            <Text bold block size="13px">
                              {' '}
                              Steps{' '}
                            </Text>
                          </Box>
                          <ul className="steps">
                            {Steps?.map((item) => {
                              let status;
                              if (currentStep?.index === item.index) {
                                status = 'current';
                              } else if (item?.index < currentStep?.index) {
                                status = 'done';
                              } else status = 'pending';
                              return (
                                <ListItem
                                  status={status}
                                  fontSize="10px"
                                  indicatorSize="12px"
                                  key={item?.description}
                                >
                                  {item?.description}
                                </ListItem>
                              );
                            })}
                          </ul>
                        </TraitGroup>
                      </Box>
                      <Box>
                        <Text block color={Theme.PrimaryGrey}>
                          <StatusIndicator label="Instruction" color="#0066F5" pulse />
                        </Text>
                        <Box
                          background={transparentize(0.8, Theme.PrimaryBorderColor)}
                          margin="8px 0"
                          pad="8px"
                          style={{ borderRadius: `${Theme.PrimaryRadius}` }}
                        >
                          <Text size="11px">{currentStep?.helperText}</Text>
                        </Box>
                      </Box>
                      <Box display="flex" width="250px">
                        {currentStep?.index !== firstElement.index && (
                          <Button
                            progress={loading}
                            pale
                            color={Theme.PrimaryFontColor}
                            fontColor={Theme.PrimaryFontColor}
                            onClick={() => handlePrevious()}
                            style={{ margin: 'auto 10px' }}
                          >
                            <Text size={Theme.Paragraph}>Previous</Text>
                          </Button>
                        )}
                        <Button
                          disabled={disableNext}
                          progress={loading}
                          onClick={() => handleNext()}
                          style={{ margin: 'auto 10px' }}
                        >
                          <Text size={Theme.Paragraph}>
                            {currentStep?.index === lastElement.index ? 'Finish' : 'Next'}
                          </Text>
                        </Button>
                      </Box>
                    </Grid>
                  </Box>
                </Box>
              </OnboardingProcesser>
            );
          }}
        </Media>
      )}
    </Fragment>
  );
};

export default Onboarding;
