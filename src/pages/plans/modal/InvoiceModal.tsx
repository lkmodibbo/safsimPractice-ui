import { Box, Button, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

import Currency from 'components/Currency';
import { Invoice } from 'components/SubscriptionInvoice';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { BasicSchoolInformationDto } from 'generated';
import { useMemo, useRef } from 'react';
import CurrencyFormat from 'react-currency-format';
import { useReactToPrint } from 'react-to-print';
import { ToWords } from 'to-words';
import { currencySymbols } from 'utils/utils';
import Money from '../../../assets/Money.svg';
import Logo from '../../../assets/full-flexisaf.svg';
import Signature from '../../../assets/signature.svg';
import useInvoiceDataGet from '../hooks/useSubscriptionInvoiceGet';
import {
  useSubscriptionCurrentPlanGet,
  useSusbcriptionHistoryGet,
} from '../hooks/useSubscriptionPlan';

interface IInvoiceModal {
  close: () => void;
  open: boolean;
  sessionId?: any;
  term?: string | null;
  termId?: string | undefined;
  schoolData: BasicSchoolInformationDto | undefined;
}

const InvoiceModal = ({ close, open, sessionId, term, termId, schoolData }: IInvoiceModal) => {
  const toWords = new ToWords({
    localeCode: 'en-NG',
    converterOptions: {
      currency: true,
      ignoreDecimal: false,
      ignoreZeroCurrency: false,
      doNotAddOnly: false,
    },
  });

  const currency = schoolData?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';

  const {
    currentSubscription,
    initResponse,
    activeStudentCount,
    termTotal,
    sessionTotal,
    amountPerStudent,
  } = useSubscriptionDetail();

  const { loading: loadingHistory, subscriptionHistory } = useSusbcriptionHistoryGet({
    sessionId,
  });

  const {
    currentSubscriptionPlan,
    fetchCurrentPlan,
    loading: loadingCurrentSubscriptionPlan,
  } = useSubscriptionCurrentPlanGet({ termId });

  const { loading, invoiceData } = useInvoiceDataGet({ sessionId });

  const invoiceRef = useRef(null);

  const reactToPrintContent = () => {
    return invoiceRef.current;
  };

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current,
    documentTitle: `${schoolData?.school_name}_Invoice_for_${sessionId}`,
  });

  const totalAmountPaid = useMemo(() => {
    return (
      invoiceData?.invoice_entries
        ?.filter((item) => {
          const matchesTerm = !term || item.term === term;
          const isSuccessful = item?.payment_status === 'SUCCESSFUL';
          return matchesTerm && isSuccessful;
        })
        ?.reduce((sum, entry) => sum + (entry.total || 0), 0) || 0
    );
  }, [invoiceData?.invoice_entries, term]);

  const computedTotal = useMemo(() => {
    if (term) {
      return (
        invoiceData?.invoice_entries
          ?.filter((entry) => entry.term === term)
          ?.reduce((sum, entry) => sum + (entry.total || 0), 0) || 0
      );
    }
    return invoiceData?.total || 0;
  }, [invoiceData?.invoice_entries, invoiceData?.total, term]);

  const totalOutstandingAmount = (computedTotal || 0) - (totalAmountPaid || 0);

  return (
    <>
      <Modal onClose={close} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={close}>&times;</ModalClose>
          <Box>
            <Box
              pad="20px 30px"
              display="flex"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                marginLeft: '50px',
              }}
            >
              <img
                src={schoolData?.logo}
                style={{ height: '50px', width: '50px', margin: '10px 0' }}
                alt={schoolData?.school_name}
              />
              <Text size="16px" bold style={{ marginLeft: '10px' }}>
                {schoolData?.school_name}
              </Text>
            </Box>
            <Box
              pad="30px"
              margin="30px"
              align="center"
              style={{ backgroundColor: '#EAEBF0', borderRadius: '10px' }}
            >
              <Box
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Text size="14px" style={{ textAlign: 'left' }}>
                  Invoice for {schoolData?.school_name}
                </Text>
                <Button
                  color="#FFFFFF"
                  fontColor={Theme.PrimaryFontColor}
                  height={25}
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    padding: '18px 12px',
                    borderRadius: '5px',
                  }}
                  iconLeft={<i className="saf-document-download" style={{ fontSize: '14px' }} />}
                  onClick={() => {
                    handlePrint(reactToPrintContent);
                  }}
                  disabled={
                    !schoolData &&
                    !computedTotal &&
                    !totalAmountPaid &&
                    !totalOutstandingAmount &&
                    !invoiceRef.current &&
                    !invoiceData
                  }
                >
                  Download invoice
                </Button>
              </Box>
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'baseline',
                  gap: '16px',
                  marginTop: '16px',
                }}
              >
                <Text size="28px" bold align>
                  <Currency
                    amount={
                      currentSubscriptionPlan?.term_total ||
                      currentSubscriptionPlan?.session_total ||
                      0
                    }
                    // currencyCode={schoolData?.currency}
                  />
                </Text>
              </Box>
              <hr style={{ margin: '16px 0px' }} />
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  textAlign: 'justify',
                  gap: '16px',
                }}
              >
                <Box style={{ display: 'flex' }}>
                  <Text style={{ width: '80px' }}>To</Text>
                  <Text>{schoolData?.school_name}</Text>
                </Box>
                <Box style={{ display: 'flex' }}>
                  <Text style={{ width: '80px' }}>From</Text>
                  <Text>FlexiSAF Edusoft Limited</Text>
                </Box>
              </Box>
            </Box>
            <Box
              pad="16px 30px"
              margin="30px"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '10px',
                border: '1px solid #D8D8E3',
              }}
            >
              <Text size="16px" bold style={{ textAlign: 'left' }}>
                Invoice
              </Text>
              <div
                style={{
                  paddingTop: '16px',
                  borderRadius: '10px',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td
                        style={{
                          padding: '12px 15px',
                          textAlign: 'left',
                          fontWeight: 500,
                          borderRight: '1px solid #EDEDED',
                          width: '60%',
                          paddingRight: '10px',
                        }}
                      >
                        No. of Student
                      </td>
                      <td
                        style={{
                          padding: '12px 15px',
                          textAlign: 'left',
                          paddingLeft: '10px',
                        }}
                      >
                        {currentSubscriptionPlan?.class_member_count}
                      </td>
                    </tr>
                    {(currentSubscription?.pricing_model === 'STANDARD_PER_STUDENT' ||
                      currentSubscription?.pricing_model === 'NON_STANDARD_PER_STUDENT' ||
                      currentSubscription?.pricing_model === 'SPLIT') && (
                      <tr>
                        <td
                          style={{
                            padding: '12px 15px',
                            borderTop: '1px solid #ddd',
                            textAlign: 'left',
                            fontWeight: 500,
                            borderRight: '1px solid #EDEDED',
                            width: '60%',
                            paddingRight: '10px',
                          }}
                        >
                          Price
                        </td>
                        <td
                          style={{
                            padding: '12px 15px',
                            borderTop: '1px solid #EDEDED',
                            textAlign: 'left',
                            paddingLeft: '10px',
                          }}
                        >
                          <Text>
                            <Currency amount={currentSubscriptionPlan?.amount_per_student || 0} />
                          </Text>
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td
                        style={{
                          padding: '12px 15px',
                          borderTop: '1px solid #EDEDED',
                          textAlign: 'left',
                          borderRight: '1px solid #EDEDED',
                          width: '60%',
                          paddingRight: '10px',
                        }}
                      >
                        <Text bold size="12px">
                          TOTAL DUE
                        </Text>
                      </td>
                      <td
                        style={{
                          padding: '12px 15px',
                          borderTop: '1px solid #EDEDED',
                          textAlign: 'left',
                          paddingLeft: '10px',
                        }}
                      >
                        <Text size="14px" bold>
                          <Currency
                            amount={computedTotal || 0}
                            // currencyCode={schoolData?.currency}
                          />
                        </Text>
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          padding: '12px 15px',
                          borderTop: '1px solid #EDEDED',
                          textAlign: 'left',
                          borderRight: '1px solid #EDEDED',
                          width: '60%',
                          fontWeight: '500',
                          paddingRight: '10px',
                        }}
                      >
                        <Text size="12px">Amount Paid</Text>
                      </td>
                      <td
                        style={{
                          padding: '12px 15px',
                          borderTop: '1px solid #EDEDED',
                          textAlign: 'left',
                          paddingLeft: '10px',
                        }}
                      >
                        <Text size="12px">
                          <Currency
                            amount={totalAmountPaid || 0}
                            // currencyCode={schoolData?.currency}
                          />
                        </Text>
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          padding: '12px 15px',
                          borderTop: '1px solid #EDEDED',
                          textAlign: 'left',
                          fontWeight: 500,
                          borderRight: '1px solid #EDEDED',
                          width: '60%',
                          paddingRight: '10px',
                        }}
                      >
                        Amount Remaining
                      </td>
                      <td
                        style={{
                          padding: '12px 15px',
                          borderTop: '1px solid #EDEDED',
                          textAlign: 'left',
                          paddingLeft: '10px',
                        }}
                      >
                        {
                          <Currency
                            amount={totalOutstandingAmount || 0}
                            // currencyCode={schoolData?.currency}
                          />
                        }
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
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
                  if (!term) return true;
                  return item?.term === term;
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
    </>
  );
};

export default InvoiceModal;
