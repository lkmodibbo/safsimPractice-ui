import { Box, Button, Grid, PageTitle, Spacer, Tag, Text } from '@flexisaf/flexibull2';
import NoSub from 'assets/no_sub.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentSubscription, selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';

const ServiceWrapper = styled.div`
  background-color: ${Theme.PrimaryWhite};
  width: 100%;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  /* background-color: red; */
`;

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

const Plans = () => {
  const history = useNavigate();
  const currentSubscription = useSelector(selectCurrentSubscription);
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';
  const column = [
    {
      title: 'Invoice',
      key: 'invoice',
    },
    {
      title: 'Billing Date',
      key: 'billing_date',
    },
    {
      title: 'Amount',
      key: 'amount',
    },
    {
      title: 'Plan',
      key: 'plan',
    },
    {
      title: 'No. of Student',
      key: 'no_of_student',
    },
    {
      title: '',
      key: 'action',
    },
  ];

  return (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text block title="Modules" size={Theme.H6}>
          Pricing & Subscription
        </Text>{' '}
      </PageTitle>
      <ServiceWrapper>
        <Box pad="30px">
          <Text block size={Theme.H5} style={{ fontWeight: '600' }}>
            {' '}
            Pricing & Subscription{' '}
          </Text>
          <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
            {' '}
            Manage your pricing & subscription details as well as your payment details{' '}
          </Text>
        </Box>
        {currentSubscription?.id ? (
          <Box pad="20px 30px">
            <Box>
              <Grid default="1fr 1fr" sm="1fr" gap="0">
                <Box
                  style={{ borderRadius: '10px', border: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Box pad="20px 20px 0px">
                    <PlanIndicator color={Theme.PrimaryRed}>
                      <div className="miniBubble"></div>
                    </PlanIndicator>
                  </Box>
                  <Box pad="10px 20px 15px">
                    <Text size={Theme.H6}> {currentSubscription?.subscription_plan?.name} </Text>
                    <Tag
                      solid
                      color={Theme.PrimaryFadedBlue}
                      style={{ borderRadius: Theme.PrimaryRadius }}
                    >
                      {' '}
                      <Text color="#0066F5" size={Theme.Paragraph}>
                        {' '}
                        Current plan{' '}
                      </Text>{' '}
                    </Tag>
                  </Box>
                  <Box pad="15px 20px">
                    <Grid default="auto max-content">
                      <Box display="flex" style={{ alignItems: 'baseline' }}>
                        <Text
                          size={Theme.H4}
                          style={{ fontFamily: 'Roboto Mono', fontWeight: '700' }}
                        >
                          <Currency
                            amount={currentSubscription?.subscription_plan?.amount[currency] ?? 0}
                          />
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
                          iconRight={
                            <span className="saf-send-sqaure-2" style={{ fontSize: Theme.H5 }} />
                          }
                          onClick={() => {
                            history('/select-plan');
                          }}
                        >
                          {' '}
                          <Text size={Theme.Paragraph}>View plans</Text>{' '}
                        </Button>
                      </Box>
                    </Grid>
                  </Box>
                </Box>
              </Grid>
            </Box>
          </Box>
        ) : (
          <Box pad="30px" align="center">
            <Box align="center">
              <img src={NoSub} height={80} />
            </Box>
            <Tag solid color="#FBDEC8" style={{ borderRadius: Theme.PrimaryRadius }}>
              <Text
                uppercase
                size={Theme.Small}
                color={Theme.PrimaryOrange}
                style={{ fontWeight: '800', letterSpacing: '2px' }}
              >
                No Subscription
              </Text>
            </Tag>
            {/* <Text block size={Theme.H5} uppercase color="#0066F5">
              No Current Subscription
            </Text> */}
            <Spacer space={20} />
            <Text block size={Theme.H6} style={{ fontWeight: '500' }}>
              Please click on the button below to view the list of available plans.
            </Text>
            <Spacer space={20} />
            <Button
              color={Theme.PrimaryFontColor}
              iconRight={<span className="saf-send-sqaure-2" style={{ fontSize: Theme.H5 }} />}
              onClick={() => {
                history('/select-plan');
              }}
            >
              {' '}
              <Text size={Theme.Paragraph}>View plans</Text>{' '}
            </Button>
          </Box>
        )}
      </ServiceWrapper>
    </Box>
  );
};

export default Plans;
