import { Box, Button, Grid, Loader, Select, Spacer, Table, Text } from '@flexisaf/flexibull2';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import Currency from 'components/Currency';
import { Invoice } from 'components/SubscriptionInvoice';
import { Theme } from 'config/theme';
import useAllSessionGet from 'general-hooks/term-hooks/useAllSessionGet';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { SubscriptionInvoiceItemResponse } from 'generated';
import moment from 'moment';
import { lighten } from 'polished';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CurrencyFormat from 'react-currency-format';
import { useDispatch } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import { getCurrentTermStart } from 'redux/configuration/actions';
import { ToWords } from 'to-words';
import { SelectOptionType } from 'utils/types';
import { currencySymbols } from 'utils/utils';
import Money from '../../assets/Money.svg';
import Logo from '../../assets/full-flexisaf.svg';
import Signature from '../../assets/signature.svg';
import useInvoiceDataGet from './hooks/useSubscriptionInvoiceGet';
import { useSusbcriptionHistoryGet } from './hooks/useSubscriptionPlan';
import InvoiceModal from './modal/InvoiceModal';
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

const columns = [
  {
    title: 'Invoice',
    dataIndex: 'invoice',
    key: 'invoice',
  },
  {
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
  },
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  // {
  //   title: 'Action',
  //   dataIndex: 'action',
  //   key: 'action',
  // },
];

const plan_colors = [Theme.PrimaryFontColor, '#0066F5', '#BE7EFC', , '#F39E5A'];

const SubscriptionHistory = () => {
  const { schoolInfo, loadingSchoolInfo, fetchSchoolInfo } = useSchoolInfoGet();
  const schoolData = schoolInfo?.basic_school_information_dto;

  const currency = schoolData?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';

  const { currentTerm, loading } = useCurrentTermGet();

  const history = useNavigate();
  const dispatch = useDispatch();

  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  const [openInvoiceModal, setOpenInvoiceModal] = useState(false);

  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [selectedTermId, setSelectedTermId] = useState<string | undefined>(undefined);

  const [selectedSession, setSelectedSession] = useState<SelectOptionType | undefined>(() => {
    if (currentTerm?.session?.name && currentTerm?.session?.id) {
      return {
        label: `${currentTerm.session.name}`,
        value: `${currentTerm.session.id}`,
      };
    } else {
      return undefined;
    }
  });

  const toWords = new ToWords({
    localeCode: 'en-NG',
    converterOptions: {
      currency: true,
      ignoreDecimal: false,
      ignoreZeroCurrency: false,
      doNotAddOnly: false,
    },
  });

  const invoiceRef = useRef(null);

  const reactToPrintContent = () => {
    return invoiceRef.current;
  };

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current,
    documentTitle: `${schoolData?.school_name}_Invoice_for_${selectedSession?.value}`,
    onAfterPrint: () => setSelectedTerm(null),
  });

  useEffect(() => {
    if (currentTerm?.session?.name && currentTerm?.session?.id) {
      setSelectedSession({
        label: currentTerm.session.name,
        value: currentTerm.session.id,
      });
    }
  }, [currentTerm]);

  const { sessions, loading: loadingSessions } = useAllSessionGet();

  const { loading: loadingInvoiceData, invoiceData } = useInvoiceDataGet({
    sessionId: selectedSession?.value,
  });

  const totalAmountPaid = useMemo(() => {
    return (
      invoiceData?.invoice_entries
        ?.filter((item) => {
          const matchesTerm = !selectedTerm || item.term === selectedTerm;
          const isSuccessful = item?.payment_status === 'SUCCESSFUL';
          return matchesTerm && isSuccessful;
        })
        ?.reduce((sum, entry) => sum + (entry.total || 0), 0) || 0
    );
  }, [invoiceData?.invoice_entries, selectedTerm]);

  const computedTotal = useMemo(() => {
    if (selectedTerm) {
      return (
        invoiceData?.invoice_entries
          ?.filter((entry) => entry.term === selectedTerm)
          ?.reduce((sum, entry) => sum + (entry.total || 0), 0) || 0
      );
    }
    return invoiceData?.total || 0;
  }, [invoiceData?.invoice_entries, invoiceData?.total, selectedTerm]);

  const totalOutstandingAmount = (computedTotal || 0) - (totalAmountPaid || 0);

  // #######   S T A R T   :  C U R R E N T   S U B S C R I P T I O N   D E T A I L S
  const {
    currentSubscription,
    initResponse,
    activeStudentCount,
    termTotal,
    sessionTotal,
    amountPerStudent,
  } = useSubscriptionDetail();

  const modiAmountPerStudent = useMemo(() => {
    let amountValue = amountPerStudent;
    switch (currentSubscription?.pricing_model) {
      case 'FLAT_FEE_PER_TERM':
        amountValue = termTotal;
        break;

      case 'FLAT_FEE_PER_SESSION':
        amountValue = sessionTotal;
        break;

      default:
        amountValue = amountPerStudent;
        break;
    }

    return amountValue;
  }, [amountPerStudent, currentSubscription?.pricing_model, sessionTotal, termTotal]);

  // #######   E N D   :   C U R R E N T   S U B S C R I P T I O N   D E T A I L S

  // #######   S T A R T   :   S U B S C R I P T I O N   H I S T O R Y
  const {
    loading: loadingHistory,
    subscriptionHistory,
    fetchSubscriptionHistory,
  } = useSusbcriptionHistoryGet({
    sessionId: selectedSession?.value,
  });

  const groupedHistory = useMemo(() => {
    const groupObj: Record<
      string,
      { term: string; paid: number; list: SubscriptionInvoiceItemResponse[] }
    > = {};

    subscriptionHistory?.map((item) => {
      if (item?.term_definition_id) {
        if (groupObj[item?.term_definition_id]) {
          groupObj[item?.term_definition_id].list.push(item);
          if (item?.status === 'SUCCESSFUL') {
            groupObj[item?.term_definition_id].paid += item?.invoice_amount || 0;
          }
        } else {
          groupObj[item?.term_definition_id] = {
            term: item?.term_definition_id,
            paid: item?.status === 'SUCCESSFUL' ? item?.invoice_amount || 0 : 0,
            list: [item],
          };
        }
      }
    });

    return groupObj;
  }, [subscriptionHistory]);
  // #######   E N D  :   S U B S C R I P T I O N   H I S T O R Y

  const paymentCallBack = useCallback(() => {
    fetchSubscriptionHistory({ sessionId: selectedSession?.value });
    dispatch(getCurrentTermStart());
  }, [dispatch, fetchSubscriptionHistory, selectedSession?.value]);

  return (
    <div>
      <Box pad="30px">
        <Grid default="auto 230px 230px" md="auto 200px 200px" gap="10px">
          <Box
            pad="20px"
            style={{
              width: '100%',
              background: `linear-gradient(180deg, #CAF5E6, #FFFDD7)`,
              borderRadius: Theme.SecondaryRadius,
              border: `0.5px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
            <Box display="flex">
              <PlanIndicator color={plan_colors[1]}>
                <div className="miniBubble"></div>
              </PlanIndicator>{' '}
              <span style={{ margin: 'auto 0 auto 10px' }}>
                {currentSubscription?.subscription_plan?.id} PLAN
              </span>
            </Box>
            <Spacer space="15" />
            <Text block size="54px">
              <b>
                <Currency amount={modiAmountPerStudent || 0} />
              </b>{' '}
              <span style={{ fontSize: '18px', color: '#2F2B4399' }}>
                /{' '}
                {(currentSubscription?.pricing_model === 'STANDARD_PER_STUDENT' ||
                  currentSubscription?.pricing_model === 'NON_STANDARD_PER_STUDENT' ||
                  currentSubscription?.pricing_model === 'SPLIT') &&
                  `student`}
                {currentSubscription?.pricing_model === 'FLAT_FEE_PER_TERM' && `term`}
                {currentSubscription?.pricing_model === 'FLAT_FEE_PER_SESSION' && `session`}
              </span>
            </Text>
            <Spacer space="10" />
            <Text size="14px" color="#2F2B4399" block>
              <i className="saf-people" /> {activeStudentCount} students in class
            </Text>
            <Spacer space="30" />
            <Box display="flex" style={{ gap: '10px' }}>
              <Button color="#000" onClick={() => history('/select-plan')}>
                Change Plan
              </Button>
              {currentSubscription?.pricing_model !== 'SPLIT' &&
                currentSubscription?.id !== 'FREE' &&
                (initResponse?.balance || 0) > 0 && (
                  <Button
                    color="#FFF"
                    fontColor={Theme.PrimaryFontColor}
                    style={{ borderColor: Theme.PrimaryFontColor }}
                    onClick={() => setOpenPaymentModal(true)}
                  >
                    Make Payment <i className="saf-receipt" />
                  </Button>
                )}
            </Box>
          </Box>
          <Box
            pad="10px 20px"
            style={{
              width: '100%',
              // background: `#F5F7FA`,
              borderRadius: Theme.SecondaryRadius,
              position: 'relative',
              clipPath: 'border-box',
              border: `0.5px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
            <Box
              style={{ padding: '10px 0', borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Text size="12px" color="#2F2B4399" block>
                Expected
              </Text>
              <Text size="24px" bold block>
                <Currency amount={initResponse?.total_amount_expected || 0} />
              </Text>
            </Box>
            <Box
              style={{
                padding: '15px 0',
                borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Text size="12px" color="#2F2B4399" block>
                Paid
              </Text>
              <Text size="24px" bold color={Theme.PrimaryBlue} block>
                <Currency amount={initResponse?.total_amount_paid || 0} />
              </Text>
            </Box>
            <Box
              style={{
                padding: '10px 0',
              }}
            >
              <Text size="12px" color="#2F2B4399" block>
                Outstanding
              </Text>
              <Text size="24px" bold color={Theme.PrimaryRed} block>
                <Currency amount={initResponse?.balance || 0} />
              </Text>
            </Box>

            <i
              className="saf-ticket"
              style={{
                position: 'absolute',
                fontSize: '58px',
                bottom: '-12px',
                right: '-20px',
                transform: 'rotate(-45deg)',
                color: '#2F2B4380',
              }}
            />
          </Box>
          <Box
            pad="20px"
            style={{
              width: '100%',
              background: `#F5F7FA`,
              borderRadius: Theme.SecondaryRadius,
              position: 'relative',
              clipPath: 'border-box',
            }}
          >
            <Text size="12px" color="#2F2B4399" block>
              Payment Due Date
            </Text>
            <Spacer space="5" />
            <Text size="26px" color="#2F2B43" block style={{ fontWeight: '600' }}>
              {currentSubscription?.grace_expiry_date
                ? moment(currentSubscription?.grace_expiry_date).format('ll')
                : '-- --'}
            </Text>
            <Spacer space="5" />

            <i
              className="saf-calendar-1"
              style={{
                position: 'absolute',
                fontSize: '58px',
                bottom: '-12px',
                right: '-20px',
                transform: 'rotate(-45deg)',
                color: '#2F2B4399',
              }}
            />
          </Box>
        </Grid>

        <Box pad="20px 0">
          <Grid default="repeat(4, 1fr)" md="repeat(4, 1fr)" sm="repeat(4, 1fr)" gap="5px">
            <Box>
              <Select
                placeholder="Select a sesssion."
                loading={loadingSessions && loading}
                options={sessions?.map((item) => ({ label: item?.name, value: item?.id }))}
                value={selectedSession}
                onChange={(value) => setSelectedSession(value)}
              />
            </Box>
            <div />
            <div />
            <Box display="flex">
              <Button
                color="#FFF"
                fontColor={Theme.PrimaryFontColor}
                style={{ border: `0.5px solid ${Theme.PrimaryFontColor}`, margin: '0 0 0 auto' }}
                onClick={() => {
                  setSelectedTerm(null);
                  handlePrint(reactToPrintContent);
                }}
              >
                <i className="saf-receipt-2-1" /> Download All
              </Button>
            </Box>
          </Grid>
        </Box>
        {loadingHistory ? (
          <Box>
            <Loader section={true} />
          </Box>
        ) : (
          <Box>
            {Object.entries(groupedHistory).map(([key, item], index) => {
              return (
                <Box key={index}>
                  <Box background="#EDEDED" pad="12px 15px" display="flex" style={{ gap: '10px' }}>
                    <Box style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Text>{item?.term} TERM</Text>
                      <Button
                        color={'#F7F7F8'}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={() => {
                          setSelectedTerm(item?.term);
                          setSelectedTermId(item?.list[0]?.term_id);
                          setOpenInvoiceModal(true);
                        }}
                      >
                        <i className="saf-document-download" />
                        Download Invoice
                      </Button>
                    </Box>
                    <Text style={{ margin: ' 0 0 0 auto' }}>
                      <Currency amount={item?.paid || 0} /> <b>TOTAL</b>
                    </Text>
                  </Box>
                  <Table naked hasShadow striped cellPad="12px 15px">
                    <table>
                      <thead>
                        <tr>
                          {columns &&
                            columns.map((elem, index) => {
                              return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                            })}
                        </tr>
                      </thead>
                      <tbody>
                        {item?.list?.map((item, index) => {
                          return (
                            <tr key={index}>
                              <td
                                key="invoice"
                                data-label="invoice"
                                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                {item?.term_definition_id}
                              </td>
                              <td key="amount" data-label="amount">
                                {item?.invoice_amount ? (
                                  <Currency amount={item?.invoice_amount || 0} />
                                ) : (
                                  `--`
                                )}
                              </td>
                              <td key="date" data-label="date">
                                {item?.date_modified
                                  ? moment(item?.date_modified).format('ll')
                                  : ''}
                              </td>
                              <td key="status" data-label="status">
                                {item?.status}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </Table>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      <InvoiceModal
        open={openInvoiceModal}
        close={() => setOpenInvoiceModal(false)}
        sessionId={selectedSession?.value}
        term={selectedTerm}
        termId={selectedTermId}
        schoolData={schoolData}
      />

      <MakePaymentModal
        open={openPaymentModal}
        onClose={() => setOpenPaymentModal(false)}
        activeStudentCount={activeStudentCount}
        currentPlan={currentSubscription}
        callback={() => paymentCallBack()}
      />

      <Invoice ref={invoiceRef} style={{ fontFamily: 'Inter' }}>
        <Box
          pad="20px 0px"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text size="28px" bold>
            Invoice
          </Text>
          <img src={Logo} style={{ height: '50px', width: '150px' }} alt="Flexisaf Logo" />
        </Box>
        <Box>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr style={{ display: 'flex' }}>
                <td
                  style={{
                    padding: '24px 0px',
                    textAlign: 'left',
                    fontWeight: 500,
                    borderTop: '1px solid #EDEDED',
                    borderBottom: '1px solid #EDEDED',
                    borderRight: '1px solid #EDEDED',
                    width: '60%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <Text bold>From</Text>
                  <Text style={{ fontWeight: '600' }}>Flexisaf Edusoft Limited</Text>
                  <Text style={{ fontWeight: '600' }}>{invoiceData?.flexisaf_address}</Text>
                  <Text style={{ fontWeight: '400' }}>{invoiceData?.flexisaf_numbers}</Text>
                  <Text style={{ fontWeight: '400' }}>{invoiceData?.flexisaf_finance_email}</Text>
                </td>
                <td
                  style={{
                    padding: '24px 15px',
                    textAlign: 'left',
                    paddingLeft: '10px',
                    borderTop: '1px solid #EDEDED',
                    borderBottom: '1px solid #EDEDED',
                    width: '40%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <Text bold>Billed to</Text>
                  <Text style={{ fontWeight: '600' }}>The Director,</Text>
                  <Text style={{ fontWeight: '600' }}>{schoolData?.school_name}</Text>
                  <Text style={{ fontWeight: '600' }}>{schoolData?.address}</Text>
                </td>
              </tr>
            </tbody>
          </table>
        </Box>
        <Box style={{ marginTop: '20px' }}>
          <table>
            <tr>
              <th style={{ width: '60%', padding: '11px 0px', textAlign: 'left' }}>Service</th>
              <th
                style={{
                  width: '15%',
                  padding: '11px 0px',
                  borderBottom: '1px solid #EDEDED',
                  textAlign: 'left',
                }}
              >
                Status
              </th>
              <th style={{ width: '60%', padding: '11px 0px' }}>Total</th>
            </tr>
            <tbody>
              {invoiceData?.invoice_entries
                ?.filter((item) => {
                  if (!selectedTerm) return true;
                  return item?.term === selectedTerm;
                })
                ?.map((item, index) => {
                  return (
                    <tr key={index}>
                      <td
                        style={{
                          padding: '11px 0px',
                          textAlign: 'left',
                          borderTop: '1px solid #EDEDED',
                        }}
                      >
                        {`${item?.description} (${item?.term} Term for ${item?.session})`}
                      </td>
                      <td style={{ padding: '11px 0px', borderTop: '1px solid #EDEDED' }}>
                        {item.payment_status}
                      </td>
                      <td
                        style={{
                          padding: '11px 0px',
                          textAlign: 'right',
                          borderTop: '1px solid #EDEDED',
                        }}
                      >
                        <CurrencyFormat
                          value={item?.total || 0}
                          displayType={'text'}
                          thousandSeparator={true}
                          prefix={`${symbol} `}
                        />
                      </td>
                    </tr>
                  );
                })}
              <tr>
                <td></td>
                <td
                  style={{
                    padding: '11px 0px',
                    textAlign: 'center',
                    color: '#0066F5',
                    borderTop: '1.5px solid #0066F5',
                    borderBottom: '1px solid #0066F5',
                    fontWeight: '700',
                  }}
                >
                  <Text bold>Amount Due</Text>
                </td>

                <td
                  style={{
                    padding: '11px 0px',
                    textAlign: 'right',
                    color: '#0066F5',
                    fontWeight: '700',
                    borderTop: '1.5px solid #0066F5',
                    borderBottom: '1px solid #0066F5',
                  }}
                >
                  <CurrencyFormat
                    value={totalOutstandingAmount || 0}
                    displayType={'text'}
                    thousandSeparator={true}
                    prefix={`${symbol} `}
                  />
                </td>
              </tr>
              <tr>
                <td style={{ padding: '11px 0px', textAlign: 'right', fontWeight: '500' }}>
                  Amount in words
                </td>
                <td style={{ padding: '11px 0px', borderTop: '1px solid #EDEDED' }}></td>
                <td style={{ padding: '11px 0px', textAlign: 'right', fontWeight: '600' }}>
                  {toWords?.convert(Number(totalOutstandingAmount || 0))}
                </td>
              </tr>
            </tbody>
          </table>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              backgroundColor: '#CAF5E6',
            }}
          >
            <img src={Money} style={{ height: '113px', width: '120px' }} alt="Money Image" />
            <Box style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Text>Make payment, follow the link below to your payment gateway</Text>
              <a href="#">
                <Text size="11px" style={{ color: '#0066F5', textDecoration: 'underline' }}>
                  {invoiceData?.payment_link ||
                    'https://www.paystack.com/payment/j92h8djsik-2938203'}
                </Text>
              </a>
            </Box>
          </Box>
          <Box
            style={{
              marginTop: '32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              alignItems: 'end',
            }}
          >
            <img
              src={Signature}
              style={{ height: '22px', width: '103px' }}
              alt="Flexisaf signature"
            />
            <Text style={{ fontWeight: '500' }}>Signature</Text>
            <Text style={{ fontWeight: '500' }}>FOR: Flexisaf Edusoft Ltd.</Text>
          </Box>
        </Box>
      </Invoice>
    </div>
  );
};

export default SubscriptionHistory;
