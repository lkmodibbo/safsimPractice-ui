import { Box, Button, Grid, Modal, ModalBody, Spacer, Text } from '@flexisaf/flexibull2';
import Hidden from 'assets/hidden.svg';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const PlanIndicator = styled.div`
  width: 25px;
  height: 25px;
  background-color: ${(props) =>
    props.color ? lighten(0.3, props.color) : lighten(0.3, props.theme.PrimaryMint)};
  position: relative;
  border-radius: 100px;
  overflow: visible;

  & .miniBubble {
    width: 12px;
    height: 12px;
    background-color: ${(props) =>
      props.color ? lighten(0.4, props.color) : lighten(0.4, props.theme.PrimaryMint)};
    position: absolute;
    top: 14px;
    right: -4px;
    border-radius: 100px;
  }
`;

const FeatureHidden = () => {
  const history = useNavigate();
  const width = useBreakpointValue({ base: '90%', md: '45vw' });
  return (
    <Modal onClose={close} open={false}>
      <ModalBody width={width}>
        <Box pad="50px 30px 50px 30px" align="center">
          <Box align="center">
            <img src={Hidden} />
          </Box>
          <Spacer space={15} />
          <Text
            uppercase
            color={Theme.PrimaryOrange}
            size={Theme.Small}
            style={{
              letterSpacing: '3px',
              fontWeight: '600',
              padding: '5px',
              background: lighten(0.4, Theme.PrimaryOrange),
              borderRadius: Theme.PrimaryRadius,
            }}
          >
            {' '}
            Limited{' '}
          </Text>
          <Spacer space={10} />
          <Text block size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
            Sorry, you have reached the limit on the total count of student for the <br />
            plan you are currently subscribed to, please upgrade your plan to continue
          </Text>
        </Box>

        <Box
          background={Theme.PrimaryWhite}
          margin="auto auto 30px"
          width="80%"
          round="high"
          style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, zIndex: 10 }}
        >
          <Box pad="20px 20px 0px">
            <PlanIndicator color={Theme.PrimaryRed}>
              <div className="miniBubble"></div>
            </PlanIndicator>
          </Box>
          <Box pad="10px 20px 15px">
            <Text size={Theme.H6}> [Name_of_plan] </Text>
          </Box>
          <Box pad="15px 20px">
            <Grid default="auto max-content">
              <Box display="flex" style={{ alignItems: 'baseline' }}>
                <Text size={Theme.H4} style={{ fontFamily: 'Roboto Mono', fontWeight: '700' }}>
                  {' '}
                  NGN200,000.00{' '}
                </Text>{' '}
                <Text size={Theme.Paragraph} style={{ margin: '0 0 0 5px' }}>
                  {' '}
                  /term
                </Text>
              </Box>
              <Box>
                <Button
                  pale
                  color="#0066F5"
                  iconRight={<span className="saf-send-sqaure-2" style={{ fontSize: Theme.H5 }} />}
                  onClick={() => {
                    history('/select-plan');
                  }}
                >
                  {' '}
                  <Text size={Theme.Paragraph}>Upgrade plan</Text>{' '}
                </Button>
              </Box>
            </Grid>
          </Box>
          <Box
            pad="15px 20px"
            background={Theme.PrimaryBackground}
            style={{
              borderBottomLeftRadius: Theme.SecondaryRadius,
              borderBottomRightRadius: Theme.SecondaryRadius,
            }}
          >
            <Text size="14px" style={{ fontWeight: '600' }}>
              {' '}
              Total student count{' '}
            </Text>
            <Box margin="15px 0 0">
              <Box display="flex" style={{ alignItems: 'center' }}>
                <span className="saf-people" style={{ fontSize: Theme.H6 }} />{' '}
                <Text>101 - 250 students</Text>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box pad="10px 0 30px" align="center">
          <Button color={Theme.PrimaryFontColor}>
            <Text>Close and go back</Text>
          </Button>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default FeatureHidden;
