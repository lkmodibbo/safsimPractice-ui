import { Box, Button, Loader, Notify, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import FailedImg from 'assets/failed_retry.svg';
import PendingImg from 'assets/pending_retry.svg';
import SuccessImg from 'assets/success_retry.svg';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { useCallback, useEffect, useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import httpClient from 'utils/http-client';
import { FIX_ANY } from 'utils/types';
import { handleError } from 'utils/utils';

const ToggleTag = styled.span`
  padding: 5px;
  background-color: ${(props) => props.color};
`;

type RetryTransactionProps = {
  open: boolean;
  close(): void;
  item: FIX_ANY;
  callback(): void;
};

const RetryTransaction = ({ open, close, item, callback }: RetryTransactionProps) => {
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);

  const verifyStudentPayment = useCallback(
    async (id) => {
      setLoading(true);
      try {
        const { data } = await httpClient.get(`/payments/verify/${id}`);
        const paymentDetail = data?.find((elem) => elem?.student_id === item?.student?.id);
        if (paymentDetail?.payment_status?.toLowerCase() === 'failed') {
          setStatus('failed');
        } else if (paymentDetail?.payment_status?.toLowerCase() === 'successful') {
          setStatus('successful');
        } else if (paymentDetail?.payment_status?.toLowerCase() === 'pending') {
          setStatus('pending');
        } else setStatus('failed');
        if (paymentDetail?.payment_status?.toLowerCase() !== item?.payment_status?.toLowerCase()) {
          callback();
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
        const err = handleError(error);
        Notify(err?.message, { position: 'top-right', status: 'error' });
      }
    },
    [callback, item?.payment_status, item?.student?.id],
  );

  useEffect(() => {
    if (status === 'pending' && item?.safsims_transaction_ref && open) {
      verifyStudentPayment(item?.safsims_transaction_ref);
    }
  }, [item?.safsims_transaction_ref, status, verifyStudentPayment, open]);

  return (
    <Media query="(max-width: 480px)">
      {(matches) => {
        return matches ? (
          <SideSheet bottom height="50vh" open={open} onClose={close} width="25vw">
            <Box margin="100px 40px 0" align="center">
              <img
                src={
                  status === 'pending'
                    ? PendingImg
                    : status === 'failed'
                    ? FailedImg
                    : status === 'successful'
                    ? SuccessImg
                    : PendingImg
                }
              />
              <Spacer space={50} />
              <Text block bold size="16px">
                Transaction
                {loading ? (
                  'status is loading...'
                ) : (
                  <span>
                    {status === 'pending'
                      ? 'Pending'
                      : status === 'failed'
                      ? 'Failed'
                      : status === 'successful'
                      ? 'Successful'
                      : 'Pending'}
                  </span>
                )}
              </Text>
              <Spacer />
              {loading ? (
                <Box>
                  <Loader />
                </Box>
              ) : (
                <>
                  {status === 'pending' && (
                    <>
                      <Text>
                        This transaction is
                        <ToggleTag
                          color={transparentize(0.8, Theme.PrimaryOrange)}
                          style={{ marginLeft: '5px', marginBottom: '10px' }}
                        >
                          <Text color={Theme.PrimaryOrange}> pending </Text>
                        </ToggleTag>{' '}
                        verification,
                      </Text>
                      <Text block style={{ marginTop: '12px' }}>
                        click the button below to retry again
                      </Text>
                      <Spacer space={30} />
                      <Button
                        progress={loading}
                        onClick={() => verifyStudentPayment(item.safsims_transaction_ref)}
                        pale
                        height={35}
                        color={Theme.PrimaryFontColor}
                        fontColor={Theme.PrimaryFontColor}
                      >
                        <Text size="12px"> Retry transaction </Text>
                      </Button>
                    </>
                  )}
                  {status === 'failed' && (
                    <>
                      <Text>
                        This transaction
                        <ToggleTag
                          color={transparentize(0.8, Theme.PrimaryRed)}
                          style={{ marginLeft: '5px', marginBottom: '10px' }}
                        >
                          <Text color={Theme.PrimaryOrange}> failed. </Text>
                        </ToggleTag>
                      </Text>
                      <Spacer space={30} />
                    </>
                  )}
                  {status === 'successful' && (
                    <>
                      <Text>
                        Your transaction
                        <ToggleTag
                          color={transparentize(0.8, Theme.PrimaryGreen)}
                          style={{ marginLeft: '5px', marginBottom: '10px' }}
                        >
                          <Text color={Theme.PrimaryOrange}> is successful. </Text>
                        </ToggleTag>
                      </Text>
                      <Spacer space={30} />
                    </>
                  )}
                </>
              )}
            </Box>
          </SideSheet>
        ) : (
          <SideSheet open={open} onClose={close} width="25vw">
            <Box margin="150px 40px 0" align="center">
              <img
                src={
                  status === 'pending'
                    ? PendingImg
                    : status === 'failed'
                    ? FailedImg
                    : status === 'successful'
                    ? SuccessImg
                    : PendingImg
                }
              />
              <Spacer space={50} />
              <Text block bold size="16px">
                Transaction{' '}
                {loading ? (
                  'status is loading...'
                ) : (
                  <span>
                    {status === 'pending'
                      ? 'Pending'
                      : status === 'failed'
                      ? 'Failed'
                      : status === 'successful'
                      ? 'Successful'
                      : 'Pending'}
                  </span>
                )}
              </Text>
              <Spacer />

              {loading ? (
                <Box>
                  <Loader />
                </Box>
              ) : (
                <>
                  {status === 'pending' && (
                    <>
                      <Text>
                        This transaction is
                        <ToggleTag
                          color={transparentize(0.8, Theme.PrimaryOrange)}
                          style={{ marginLeft: '5px', marginBottom: '10px' }}
                        >
                          <Text color={Theme.PrimaryOrange}> pending </Text>
                        </ToggleTag>{' '}
                        verification,
                      </Text>
                      <Text block style={{ marginTop: '12px' }}>
                        click the button below to retry again
                      </Text>
                      <Spacer space={30} />
                      <Button
                        progress={loading}
                        onClick={() => verifyStudentPayment(item.safsims_transaction_ref)}
                        pale
                        height={30}
                        color={Theme.PrimaryFontColor}
                        fontColor={Theme.PrimaryFontColor}
                      >
                        <Text size="11px"> Retry transaction </Text>
                      </Button>
                    </>
                  )}
                  {status === 'failed' && (
                    <>
                      <Text>
                        This transaction
                        <ToggleTag
                          color={transparentize(0.8, Theme.PrimaryRed)}
                          style={{ marginLeft: '5px', marginBottom: '10px' }}
                        >
                          <Text color={Theme.PrimaryOrange}> failed. </Text>
                        </ToggleTag>
                      </Text>
                      <Spacer space={30} />
                    </>
                  )}
                  {status === 'successful' && (
                    <>
                      <Text>
                        Your transaction
                        <ToggleTag
                          color={transparentize(0.8, Theme.PrimaryGreen)}
                          style={{ marginLeft: '5px', marginBottom: '10px' }}
                        >
                          <Text color={Theme.PrimaryOrange}> is successful. </Text>
                        </ToggleTag>
                      </Text>
                      <Spacer space={30} />
                    </>
                  )}
                </>
              )}
            </Box>
          </SideSheet>
        );
      }}
    </Media>
  );
};

export default RetryTransaction;
