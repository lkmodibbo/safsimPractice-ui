import { Box, Button, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { useEffect } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectIsLoading, selectPaymentStatus } from 'redux/invoice/selectors';
import { selectActiveChildPayment } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import { FIX_ANY } from 'utils/types';
import { nameOrder } from 'utils/utils';
import success from '../../../assets/payment_success.svg';
import useIsDirectPayCheck from '../hooks/useIsDirectPayCheck';
import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import { CSAT_ID } from 'utils/constants';

type PaymentSuccessProps = {
  paymentStatus: string;
  loading: boolean;
  activeChildPayment: FIX_ANY;
};

const PaymentSuccess = ({ paymentStatus, loading, activeChildPayment }: PaymentSuccessProps) => {
  const history = useNavigate();

  const { isDirectPay } = useIsDirectPayCheck();
  const { FeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    time_ms: 5000,
    question: 'How satisfied are you with using SAFSIMS?',
  });

  const redirect = () => {
    if (!isDirectPay) {
      history(`/school-fees`);
    } else {
      history(-3);
    }
  };

  useEffect(() => {
    if (paymentStatus && paymentStatus === 'failed') {
      const url = isDirectPay ? '/direct-payment-fail' : '/payment-fail';
      history(url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentStatus, history]);

  return (
    <Box pad="30px 36px">
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <Box width="85%" align="center" margin="8% auto">
              {loading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <>
                  <img src={success} height="140px" />
                  <Spacer space="40px" />
                  <Text block size="20px" color="#373737" style={{ fontWeight: 'bolder' }}>
                    {' '}
                    Payment Successful{' '}
                  </Text>
                  <Spacer space="30px" />
                  <Text size="16px" color="#373737" style={{ lineHeight: '25px' }}>
                    An Amount of{' '}
                    <Text bold color={Theme.PrimaryColor}>
                      {' '}
                      <Currency amount={activeChildPayment?.paymentAmount} />{' '}
                    </Text>
                    for{' '}
                    {activeChildPayment.isBulk ? (
                      <Text bold> {nameOrder({ data: activeChildPayment })} </Text>
                    ) : (
                      <Text> your children </Text>
                    )}
                    was paid successfully.{' '}
                  </Text>
                  <Spacer space="60px" />
                  <Button color={Theme.PrimaryFontColor} onClick={() => redirect()}>
                    {' '}
                    Go to payments{' '}
                  </Button>
                </>
              )}
            </Box>
          ) : (
            <Box width="40%" align="center" margin="8% auto">
              {loading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <>
                  <img src={success} />
                  <Spacer space="40px" />
                  <Text block size="30px" color="#373737" style={{ fontWeight: 'bolder' }}>
                    {' '}
                    Payment Successful{' '}
                  </Text>
                  <Spacer space="30px" />
                  <Text size="16px" color="#373737" style={{ lineHeight: '25px' }}>
                    An Amount of{' '}
                    <Text bold color={Theme.PrimaryColor}>
                      {' '}
                      <Currency amount={activeChildPayment?.paymentAmount} />{' '}
                    </Text>
                    for{' '}
                    {activeChildPayment.isBulk ? (
                      <Text bold> {nameOrder({ data: activeChildPayment })} </Text>
                    ) : (
                      <Text bold> your children </Text>
                    )}
                    was paid successfully.{' '}
                  </Text>
                  <Spacer space="60px" />
                  <Button color="#FFF" fontColor={Theme.PrimaryColor} onClick={() => redirect()}>
                    {' '}
                    Go to payments{' '}
                  </Button>
                </>
              )}
            </Box>
          );
        }}
      </Media>
      <FeedbackModal />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  paymentStatus: selectPaymentStatus,
  loading: selectIsLoading,
  activeChildPayment: selectActiveChildPayment,
});

export default connect(mapStateToProps)(PaymentSuccess);
