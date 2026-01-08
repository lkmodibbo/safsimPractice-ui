import { Box, Button, Loader, PageTitle, Select, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { SubscriptionPlanDto } from 'generated';
import { lighten } from 'polished';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentTermStart } from 'redux/configuration/actions';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import VERIFIED_ICON from '../../assets/verified.svg';
import { useSubscriptionPlansGet } from './hooks/useSubscriptionPlan';
import MakePaymentModal from './modal/makePaymentModal';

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

const featureList = [
  'PARENT_MANAGEMENT',
  'STUDENT_MANAGEMENT',
  'STAFF_MANAGEMENT',
  'FEES_MANAGEMENT',
  'RESULT_MANAGEMENT',
  'MESSAGING',
  'ATTENDANCE',
  'CBT',
  'LESSON_PLAN',
  'EXPENSES',
  'INVENTORY_MANAGEMENT',
  'PAYROLL',
];

const plan_colors = [Theme.PrimaryFontColor, '#0066F5', '#6e097f', '#F39E5A'];

const PlanCard = ({
  plan,
  currency,
  planIndex,
  handleSelected,
  isActive,
  activeStudentCount,
  isStandardPricingModel,
}: {
  plan: SubscriptionPlanDto;
  currency: string;
  planIndex: number;
  isActive: boolean;
  activeStudentCount: number;
  isStandardPricingModel: boolean;
  handleSelected: (studentCount?: SelectOptionType) => void;
}) => {
  const [studentCount, setStudentCount] = useState<SelectOptionType>();

  const amountOptions = useMemo(() => {
    return currency &&
      plan?.currency_student_count_amount_map &&
      plan?.currency_student_count_amount_map[currency]
      ? plan?.currency_student_count_amount_map[currency]
      : {};
  }, [currency, plan?.currency_student_count_amount_map]);

  const studentCountOption = useMemo(() => {
    const list = Object.entries(amountOptions).map(([key, value]) => ({
      label: `${key} Students`,
      value: value,
    }));

    if (list[0]) {
      setStudentCount(list[0]);
    }

    return list;
  }, [amountOptions]);

  const amountPerStudent = studentCount ? studentCount?.value : 0;

  return (
    <Box
      style={{
        borderRadius: '12px',
        border: isActive
          ? `2px solid ${Theme.PrimaryColor}`
          : `0.5px solid ${Theme.PrimaryBorderColor}`,
        padding: '20px',
        minWidth: '340px',
      }}
    >
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Text size="18px" bold style={{ textTransform: 'capitalize' }}>
          {plan.id?.toLocaleLowerCase()}
        </Text>
        <span>
          <PlanIndicator color={plan_colors[planIndex]}>
            <div className="miniBubble"></div>
          </PlanIndicator>
        </span>
      </Box>

      {isStandardPricingModel ? (
        <>
          <Box
            pad="10px 0"
            style={{
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Text size="28px" bold>
              <Currency amount={amountPerStudent} />{' '}
              <span
                style={{
                  color: '#A0ABBB',
                  fontSize: '14px',
                  paddingLeft: '10px',
                  fontWeight: '400',
                }}
              >
                {' '}
                per students
              </span>
            </Text>
          </Box>
          <Box pad="5px 0">
            {plan.id === 'FREE' ? (
              <Text size="18px" bold>
                Limited to 50 Students in class
              </Text>
            ) : (
              <Select
                placeholder="Select student..."
                options={studentCountOption}
                value={studentCount}
                onChange={(value) => setStudentCount(value)}
              />
            )}
          </Box>
        </>
      ) : null}

      <Box pad="15px 0">
        {plan.id === 'FREE' ? (
          <Button color={'#F5F5F7'} fontColor={Theme.PrimaryFontColor} block>
            Limited to 50 <i className="saf-people" />
            students
          </Button>
        ) : (
          <Button
            color={isActive ? '#F5F5F7' : Theme.PrimaryColor}
            fontColor={isActive ? Theme.PrimaryFontColor : '#FFF'}
            onClick={isActive ? () => {} : () => handleSelected(studentCount)}
            block
          >
            {isActive ? `Current Plan` : `Purchase Plan`}
          </Button>
        )}
      </Box>

      <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
        {featureList
          ?.sort((a, b) => {
            const isPresent = plan?.features?.includes(a as any);
            if (isPresent) return -1;
            return 1;
          })
          ?.map((item) => {
            const isPresent = plan?.features?.includes(item as any);
            return (
              <li
                style={{
                  color: isPresent ? 'inherit' : '#A0ABBB',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px 0',
                  textTransform: 'capitalize',
                }}
              >
                {isPresent ? (
                  <img src={VERIFIED_ICON} height="20px" style={{ paddingRight: '8px' }} />
                ) : (
                  <i
                    className="saf-close-circle"
                    style={{ paddingRight: '8px', color: Theme.PrimaryFontColor, fontSize: '18px' }}
                  />
                )}{' '}
                {item?.replaceAll('_', ' ').toLocaleLowerCase()}
              </li>
            );
          })}
      </ul>
    </Box>
  );
};

const SelectPlan = () => {
  const dispatch = useDispatch();
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';

  const { loading: loadingCurrentTerm, currentTerm } = useCurrentTermGet();
  const [openMakePaymentModal, setOpenMakePaymentModal] = useState<SubscriptionPlanDto>();

  const { plans, loadingPlan } = useSubscriptionPlansGet();

  const { currentSubscription, activeStudentCount } = useSubscriptionDetail();

  const paymentCallback = () => {
    dispatch(getCurrentTermStart());
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>Pricing & Subscription</Text>
      </PageTitle>
      <BreadCrumbs links={[{ path: `/subscription`, text: 'Subscription' }]} last="Change plan" />
      <Box align="center" margin="20px 0 15px">
        <Text color="#0066F5" size={Theme.Small} style={{ fontWeight: '600' }}>
          {' '}
          <span
            style={{
              padding: '8px 10px',
              border: `0.5px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: '15px',
            }}
          >
            Pricing
          </span>{' '}
        </Text>
        <Spacer space={20} />
        <Text block bold size={Theme.H5}>
          Choose the Perfect Plan for Your School
        </Text>
        <Spacer space={15} />
        <Text size={Theme.Paragraph}>
          Whether you are just coming onboard or upgrading, we have a plan just for you.
        </Text>
      </Box>

      {loadingPlan ? (
        <Box align="center" pad="20px 0">
          <Loader />
        </Box>
      ) : (
        <Box margin="30px 0 0">
          <Box pad="20px 0">
            <Box style={{ display: 'flex', flexWrap: 'no-wrap', gap: '15px', overflowX: 'scroll' }}>
              {plans
                ?.filter((item) => item?.id !== 'FREE')
                .map((plan, planIndex) => {
                  const isActive = plan?.id === currentSubscription?.subscription_plan?.id;
                  const isStandardPricingModel =
                    currentSubscription?.pricing_model === 'STANDARD_PER_STUDENT';
                  return (
                    <PlanCard
                      plan={plan}
                      key={planIndex}
                      currency={currency}
                      planIndex={planIndex}
                      activeStudentCount={activeStudentCount}
                      isActive={isActive}
                      isStandardPricingModel={isStandardPricingModel}
                      handleSelected={() => {
                        setOpenMakePaymentModal(plan);
                      }}
                    />
                  );
                })}
            </Box>
          </Box>
        </Box>
      )}

      <MakePaymentModal
        open={openMakePaymentModal?.id ? true : false}
        onClose={() => setOpenMakePaymentModal(undefined)}
        selectedPlan={openMakePaymentModal}
        activeStudentCount={activeStudentCount}
        currentPlan={currentSubscription}
        callback={() => paymentCallback()}
      />
    </Box>
  );
};

export default SelectPlan;
