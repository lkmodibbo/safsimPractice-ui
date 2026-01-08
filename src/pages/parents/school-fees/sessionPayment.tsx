import {
  Avatar,
  Box,
  Button,
  CardSelector,
  Grid,
  Loader,
  Notify,
  PageTitle,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';

import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { CreateStudentInvoiceItemRequest, StudentTermInvoiceSummaryDto } from 'generated';
import moment from 'moment';
import useAddItemToInvoice from 'pages/fees-management/student-profile-page/hooks/useAddItemToInvoice';
import { ComplianceInfo } from 'pages/safsims-configuration/tabs/complianceModal';
import { transparentize } from 'polished';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { setActiveChildPayment } from 'redux/users/actions';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import redirect_url from 'utils/paymentRedirectUrl';
import { calcStripeFee } from 'utils/stripeKey';
import {
  currencySymbols,
  formatNumber,
  getUrlParam,
  MonthObject,
  paymentOptions,
} from 'utils/utils';
import useBulkTermPayment from '../hooks/useBulkTermPayment';
import useChildrenInvoiceSummariesGet from '../hooks/useChildrenInvoiceSummariesGet';
import useIsDirectPayCheck from '../hooks/useIsDirectPayCheck';
import useTermAttendedByChildren from '../hooks/useTermsAttendedByChildren';
import MonthlyCollapsible from './components/MonthlyCollapsible';
import StudentCollapsible from './components/StudentCollapsible';
import MakeBulkPaymentModal from './modals/bulkPaymentModal';
import { ServiceWrapper } from './multiple-pay';

export const Remove = styled.div`
  background-color: ${(props) => (props.add ? Theme.PrimaryGreen : Theme.PrimaryRed)};
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 25px;
  width: 25px;
  border-radius: 5px;
  font-size: 16px;

  & span {
    margin-top: -2px;
  }
`;

export const InvoiceItemsTable = styled.div`
  width: 100%;
  margin: 20px 0;
  border-radius: 3px;
  border: 1px solid #d1d1d1;

  & .item_name {
    width: 55%;
    border-right: 1px solid #d1d1d1;

    @media (max-width: 480px) {
      width: 45%;
    }
  }

  & .price {
    width: 20%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};

    @media (max-width: 480px) {
      display: none;
    }
  }

  & .quantity {
    width: 5%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};

    @media (max-width: 480px) {
      width: 15%;
    }
  }
  & .sub_total {
    width: 20%;

    @media (max-width: 480px) {
      width: 30%;
    }
  }
`;

const SessionPayment = () => {
  const { isDirectPay } = useIsDirectPayCheck();
  const history = useNavigate();

  const isTermly = useIsTermlySetup();
  const currency = useCurrency();
  const currencySymbol = currencySymbols[currency]?.symbol ?? '₦';

  const { basic_school_information_dto } = useSelector(selectSchoolInfo);

  const user = useSelector(selectCurrentUser);
  const { linked_students } = user;

  const [paymentMethod, setPaymentMethod] = useState('');
  const [bulkPaymentModal, setBulkPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({});

  const parentChildren = useMemo(
    () => linked_students?.map((child) => child.student),
    [linked_students],
  );

  const studentIds = useMemo(() => parentChildren?.map((item) => item.id), [parentChildren]);

  const session = getUrlParam('session') as string;
  const year = getUrlParam('year');

  // ########  START :  M O N T H L Y  S T U D E N T   I N V O I C E

  const { invoiceSummaries, loading: loadingInvoiceSummaries } = useChildrenInvoiceSummariesGet({
    studentIds: studentIds || [],
  });

  const sortedMonthlyInvoiceSumaries: Record<number, StudentTermInvoiceSummaryDto[]> = // TODO: Update the logic to return a sorted Array for the list.
    useMemo(() => {
      const data = {};
      invoiceSummaries?.forEach((invoice) => {
        const year = invoice.year ?? 'sample';
        if (data[year]) {
          if ((invoice?.invoice_summary?.total_bill || 0) > 0) {
            data[year].push(invoice);
          }
        } else {
          data[year] = [invoice];
        }
      });
      return data;
    }, [invoiceSummaries]);

  const getUniqueMonthsWithOutstanding = (invoices: StudentTermInvoiceSummaryDto[]) => {
    const months: Record<string, StudentTermInvoiceSummaryDto[]> = {};
    invoices?.forEach((item) => {
      const isBalance = (item?.invoice_summary?.balance || 0) > 0;
      if (item.month && isBalance) {
        if (months[item.month]) {
          months[item.month].push(item);
        } else {
          months[item.month] = [item];
        }
      }
    });

    return months;
  };

  const [removedMonths, setRemovedMonths] = useState<string[]>([]);

  const monthList = useMemo(() => {
    const list = year
      ? getUniqueMonthsWithOutstanding(sortedMonthlyInvoiceSumaries[year] ?? [])
      : [];

    if (removedMonths?.length > 0) {
      removedMonths.forEach((item) => delete list[item]);
    }

    return list;
  }, [removedMonths, sortedMonthlyInvoiceSumaries, year]);

  const dateArray = moment().format('MMMM, YYYY').toUpperCase().split(',');

  const monthlyInvoiceList = useMemo(() => {
    const list = Object.entries(monthList)
      ?.sort(([a], [b]) => {
        let a_index = MonthObject[a];
        let b_index = MonthObject[b];

        if (b === dateArray[0] && year === dateArray[1].trim()) {
          b_index = 70;
        }
        if (a === dateArray[0] && year === dateArray[1].trim()) {
          a_index = 70;
        }

        return b_index - a_index;
      })
      .map(([key, invoiceList]) => {
        const totalOutstanding = invoiceList?.reduce(
          (acc, curr) => acc + (curr?.invoice_summary?.balance || 0),
          0,
        );

        return {
          invoiceList,
          month: key,
          totalOutstanding,
        };
      });

    return list;
  }, [dateArray, monthList, year]);

  const totalMonthlyOutstanding = monthlyInvoiceList?.reduce(
    (acc, curr) => (acc = acc + curr?.totalOutstanding),
    0,
  );
  // ########  END  :  M O N T H L Y  S T U D E N T   I N V O I C E

  const { groupedTermsBySessions } = useTermAttendedByChildren({
    studentIds: studentIds || [],
  });

  const termIds = useMemo(
    () => groupedTermsBySessions?.[session]?.map((term) => term?.term_id),
    [groupedTermsBySessions, session],
  );

  const {
    bulkTermPaymentInfo,
    loading,
    refetch: refetchCheckout,
    getBulkTermPaymentInfo,
  } = useBulkTermPayment({
    studentIds,
    termIds,
  });

  const { addItemToInvoice, loading: addingItem } = useAddItemToInvoice({
    callback: refetchCheckout,
  });

  const allowedPaymentGateway = paymentOptions.filter((elem) => elem.currency?.includes(currency));

  const { API_BASE_URL } = redirect_url;

  const callbackUrl = isDirectPay
    ? `${API_BASE_URL}/direct-payment-verification`
    : `${API_BASE_URL}/payment-verification`;

  const filteredStudents = useMemo(
    () =>
      bulkTermPaymentInfo
        ?.map((student) => {
          return {
            ...student,
            student_payment_term_breakdown_list: student?.student_payment_term_breakdown_list
              ?.filter((term) => (term?.total_balance || 0) > 0)
              ?.map((item) => item),
          };
        })
        ?.filter((student) => {
          return (
            student.student_payment_term_breakdown_list &&
            student?.student_payment_term_breakdown_list?.length > 0
          );
        }),

    [bulkTermPaymentInfo],
  );

  const [children, setChildren] = useState(filteredStudents);
  const [removedChildren, setRemovedChildren] = useState<any[]>([]);
  const [removedTerms, setRemovedTerms] = useState({});

  useEffect(() => {
    setChildren(filteredStudents);
  }, [filteredStudents]);

  const addChild = (child) => {
    const newArr = children.filter(
      (student) => student?.student_info?.id !== child.student_info.id,
    );
    setChildren([...newArr, child]);
    const newRemovedArr = removedChildren.filter(
      (student) => student?.student_info?.id !== child.student_info.id,
    );
    setRemovedChildren(newRemovedArr);
  };

  const removeChild = (child) => {
    if (children.length > 1) {
      const newArr = children.filter(
        (student) => student?.student_info?.id !== child.student_info.id,
      );
      setChildren(newArr);
      setRemovedChildren([...removedChildren, child]);
    }
  };

  const totals = useMemo(() => {
    const totals = children
      .flatMap((student) => student.student_payment_term_breakdown_list)
      .reduce(
        (acc, term) => {
          acc.totalAmountExpected += term?.total_amount_expected || 0;
          acc.totalAmountPaid += term?.total_amount_paid || 0;
          acc.totalDiscount += term?.total_discount || 0;
          acc.totalBalance += term?.total_balance || 0;
          return acc;
        },
        {
          totalAmountExpected: 0,
          totalAmountPaid: 0,
          totalDiscount: 0,
          totalBalance: 0,
        },
      );

    return totals;
  }, [children]);

  const studentBreakdown = useMemo(
    () =>
      children?.map((student) => ({
        student_id: student?.student_info?.id,
        term_amount_breakdown_list: student?.student_payment_term_breakdown_list?.map((term) => ({
          amount: term?.total_balance,
          term_id: term?.term?.term_id,
        })),
      })),

    [children],
  );

  const removeTerm = (studentId, termId) => {
    const updatedData = children?.map((student) => {
      if (student?.student_info?.id === studentId) {
        const termToRemove = student?.student_payment_term_breakdown_list?.find(
          (term) => term?.term?.term_id === termId,
        );

        if (termToRemove) {
          setRemovedTerms((prevRemovedTerms) => ({
            ...prevRemovedTerms,
            [studentId]: [...(prevRemovedTerms[studentId] || []), termToRemove],
          }));

          return {
            ...student,
            student_payment_term_breakdown_list:
              student.student_payment_term_breakdown_list?.filter(
                (term) => term?.term?.term_id !== termId,
              ),
          };
        }
      }
      return student;
    });

    setChildren(updatedData);
  };

  const restoreTerm = (studentId, termId) => {
    const updatedData = children?.map((student) => {
      if (student?.student_info?.id === studentId) {
        const termToRestore = removedTerms[studentId]?.find((term) => term.term.term_id === termId);

        if (termToRestore) {
          setRemovedTerms((prevRemovedTerms) => ({
            ...prevRemovedTerms,
            [studentId]: prevRemovedTerms[studentId]?.filter(
              (term) => term?.term?.term_id !== termId,
            ),
          }));

          return {
            ...student,
            student_payment_term_breakdown_list: [
              ...(student?.student_payment_term_breakdown_list || []),
              termToRestore,
            ],
          };
        }
      }
      return student;
    });

    setChildren(updatedData);
  };

  const totalAmount = isTermly ? totals?.totalBalance : totalMonthlyOutstanding;

  // Transaction Charges
  let providerCharges = children?.[0]?.payment_provider_charges?.find(
    (item) => item?.payment_method?.toUpperCase() === paymentMethod?.toUpperCase(),
  );
  // TODO: MOVE STRIPE TRANSACTION CALC TO API
  if (paymentMethod?.toUpperCase() === 'STRIPE') {
    providerCharges = {
      other_charges: 0,
      payment_method: 'STRIPE',
      payment_provider_charge: calcStripeFee(totalAmount || 0, currency).fee,
    };
  }

  const childCharges = children
    ?.map((child) => {
      const numberOfTerms = child?.student_payment_term_breakdown_list?.length || 0;
      const charge = numberOfTerms * (providerCharges?.other_charges ?? 0);
      return charge;
    })
    ?.reduce((acc, charge) => acc + charge, 0);

  const serviceCharge = (providerCharges?.payment_provider_charge ?? 0) + (childCharges ?? 0);

  const total = totalAmount + serviceCharge;

  const dispatch = useDispatch();

  const startPayment = () => {
    if (!paymentMethod) {
      Notify('Please select a valid payment method.', { status: 'info' });
    } else {
      const data = {
        session_id: session,
        email: user?.email,
        redirect_url: callbackUrl,
        payment_method: paymentMethod?.toLocaleUpperCase(),
        total: totalAmount,
        currency,
        parent_id: user?.parent_id,
        student_breakdown_list: studentBreakdown,
        web: true,
        latest_version: true,
      };

      if (!isTermly) {
        const studentMonthlyBreakdown = {};

        monthlyInvoiceList?.forEach(({ invoiceList, month }) => {
          invoiceList?.forEach((item) => {
            const student_id = item?.invoice_summary?.student_info?.id;
            if (student_id) {
              if (studentMonthlyBreakdown[student_id]) {
                studentMonthlyBreakdown[student_id].amount_breakdown_list.push({
                  amount: item?.invoice_summary?.balance,
                  month: month,
                  year: year,
                });
              } else {
                studentMonthlyBreakdown[student_id] = {
                  student_id: student_id,
                  amount_breakdown_list: [
                    {
                      amount: item?.invoice_summary?.balance,
                      month: month,
                      year: year,
                    },
                  ],
                };
              }
            }
          });
        });

        data['student_monthly_breakdown_list'] = Object.values(studentMonthlyBreakdown);
      }

      setPaymentData(data);
      dispatch(setActiveChildPayment({ isBulk: true, paymentAmount: data.total }));
      setBulkPaymentModal(true);
    }
  };

  return (
    <Box pad="30px 36px" style={{ overflow: 'auto' }}>
      <PageTitle>
        <Text size={Theme.H6}>School Fees</Text>
      </PageTitle>
      <BreadCrumbs
        links={[
          isDirectPay
            ? { text: 'School Fees', onClick: () => history(-1) }
            : { path: `/school-fees`, text: 'School Fees' },
        ]}
        last="Make payment for entire session"
      />
      <Box margin="30px 0 0 0" pad="0">
        <Box display="inline-block" pad="6px 6px" margin="0 10px 0 0">
          <i
            className="saf-people"
            style={{ fontSize: '24px', color: Theme.PrimaryGrey, marginLeft: '0' }}
          />
        </Box>
        <Text size="16px">Make payment for entire session</Text>
      </Box>

      {loading ? (
        <>
          <Box pad="150px 0">
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        </>
      ) : (
        <Box>
          <Box
            style={{
              border: `1px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: '5px',
              marginTop: '20px',
            }}
          >
            <Box style={{ padding: '15px' }}>
              <Text bold block uppercase size="10px" style={{ color: Theme.PrimaryGrey }}>
                {isTermly ? 'SESSION' : 'YEAR'}
              </Text>
              <Box style={{ marginTop: '5px' }}>
                <Text bold uppercase size="16px" style={{ color: Theme.PrimaryColor }}>
                  {isTermly ? session?.split('-')?.join('/') : year}
                </Text>
              </Box>
            </Box>
            <Box
              style={{
                display: 'flex',
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                backgroundColor: '#FCFCFC',
                padding: '20px 15px',
                width: '100%',
              }}
            >
              <Box pad="0">
                <i
                  className="saf-receipt-2-1"
                  style={{
                    fontSize: '24px',
                    color: Theme.PrimaryGrey,
                    marginRight: '10px',
                  }}
                />
              </Box>

              <Box margin="5px 0 0">
                <Text block>Your school fees bill</Text>
                <Text block bold size="32px" style={{ margin: '10px 0' }}>
                  <Currency amount={formatNumber(totalAmount)} />
                </Text>
                <Text style={{ color: Theme.PrimaryGrey }}>
                  This is the sum total of all your children's fees put together including discounts
                  in the above mentioned sections
                </Text>
              </Box>
            </Box>
          </Box>

          <ServiceWrapper style={{ marginTop: '30px' }}>
            <Grid default="60% 39%" sm="1fr">
              <Box style={{ marginRight: '15px' }}>
                {removedChildren?.length ? (
                  <Box>
                    <Box margin="0 0 20px 0">
                      <Text>Add to payment list</Text>
                    </Box>
                    <Grid>
                      {removedChildren?.map((child) => (
                        <Box
                          display="flex"
                          margin="0 20px 0 0"
                          style={{ alignItems: 'center' }}
                          key={child.id}
                        >
                          <Box margin="0 10px 0 0">
                            <Avatar
                              src={child?.student_info?.profile_picture}
                              round
                              name={child?.student_info?.full_name}
                            />
                          </Box>
                          <Box style={{ width: '100px' }}>
                            <Text block>{child?.student_info?.full_name}</Text>
                            <Text block size="10px">
                              {`${child?.student_info?.class_level_name} ${child?.student_info?.arm_name}`}
                            </Text>
                          </Box>
                          <Remove add onClick={() => addChild(child)} style={{ cursor: 'pointer' }}>
                            <span>&#43;</span>
                          </Remove>
                        </Box>
                      ))}
                    </Grid>
                    <Spacer space="40" />
                  </Box>
                ) : (
                  ''
                )}

                {removedMonths?.length > 0 ? (
                  <Box>
                    <Box margin="0 0 20px 0">
                      <Text>Add to payment list</Text>
                    </Box>
                    <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {removedMonths?.map((month, index) => (
                        <Box
                          display="flex"
                          style={{
                            alignItems: 'center',
                            padding: '5px 8px',
                            border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                            borderRadius: '10px',
                          }}
                          key={`${month}-${index}`}
                        >
                          <Box style={{ paddingRight: '10px' }}>
                            <Text block>{month}</Text>
                          </Box>
                          <Remove
                            add
                            onClick={() =>
                              setRemovedMonths((prev) => [
                                ...prev?.filter((item) => item !== month),
                              ])
                            }
                            style={{ cursor: 'pointer' }}
                          >
                            <span>&#43;</span>
                          </Remove>
                        </Box>
                      ))}
                    </Box>
                    <Spacer space="40" />
                  </Box>
                ) : null}

                {isTermly ? (
                  <>
                    {children?.map((child) => {
                      const totalOutstanding = child?.student_payment_term_breakdown_list?.reduce(
                        (sum, term) => sum + (term.total_balance || 0),
                        0,
                      );
                      return (
                        <StudentCollapsible
                          child={child}
                          removeChild={removeChild}
                          totalOutstanding={totalOutstanding}
                          removedTerms={removedTerms}
                          restoreTerm={restoreTerm}
                          removeTerm={removeTerm}
                          refetchCheckout={refetchCheckout}
                          addingItem={addingItem}
                          addToInvoice={(request: CreateStudentInvoiceItemRequest) => {
                            // @ts-ignore
                            request.parent_id = user?.parent_id;
                            addItemToInvoice(child?.student_info?.id as string, request);
                          }}
                        />
                      );
                    })}
                  </>
                ) : (
                  <>
                    {loadingInvoiceSummaries ? (
                      <Box display="flex">
                        <Loader style={{ margin: 'auto' }} />
                      </Box>
                    ) : (
                      <>
                        {monthlyInvoiceList.map(
                          ({ month, invoiceList, totalOutstanding }, index) => {
                            return (
                              <MonthlyCollapsible
                                key={`${month}-${index}`}
                                month={month}
                                year={year}
                                invoiceList={invoiceList}
                                totalOutstanding={totalOutstanding ?? 0}
                                removeMonth={() => setRemovedMonths((prev) => [...prev, month])}
                              />
                            );
                          },
                        )}
                      </>
                    )}
                  </>
                )}
              </Box>

              <Box margin="20px 0 0">
                <Box
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: '5px',
                  }}
                >
                  <div style={{ display: 'flex' }}>
                    <div
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        padding: '10px 15px',
                        width: '25%',
                      }}
                    >
                      <p>Sub Total [{currencySymbol}]</p>
                    </div>
                    <div
                      style={{
                        padding: '10px 15px',
                        textAlign: 'right',
                        fontFamily: 'monospace',
                        width: '75%',
                      }}
                    >
                      <p>{formatNumber(totalAmount)}</p>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                    }}
                  >
                    <div
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        padding: '10px 15px',
                        width: '25%',
                      }}
                    >
                      <p>Charges [{currencySymbol}]</p>
                    </div>
                    <div
                      style={{
                        padding: '10px 15px',
                        textAlign: 'right',
                        fontFamily: 'monospace',
                        width: '75%',
                      }}
                    >
                      <p>{formatNumber(serviceCharge)}</p>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                      backgroundColor: transparentize(0.95, '#BFD8FC'),
                    }}
                  >
                    <div
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                        padding: '10px 15px',
                        width: '25%',
                      }}
                    >
                      <p>TOTAL [{currencySymbol}]</p>
                    </div>
                    <div
                      style={{
                        padding: '0 15px',
                        textAlign: 'right',
                        fontFamily: 'monospace',
                        width: '75%',
                        fontSize: '20px',
                        fontWeight: 'bold',
                      }}
                    >
                      <p>{formatNumber(total)}</p>
                    </div>
                  </div>
                </Box>

                <Box margin="30px 0 100px">
                  <Text bold block>
                    Payment options
                  </Text>
                  <Box margin="5px 0 10px">
                    <Text>Select which gateway you would like to use to make payment</Text>
                  </Box>
                  <Grid
                    default={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'}
                    tablet={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'}
                    sm="1fr"
                  >
                    {allowedPaymentGateway?.map((elem, index) => {
                      return (
                        <CardSelector
                          key={index}
                          name="select"
                          value={elem?.name}
                          view="label"
                          label={<img src={elem.logo} />}
                          type="radio"
                          description="Online Payment"
                          onChange={(e) => {
                            if (e.target.checked) {
                              setPaymentMethod(elem?.name);
                            }
                          }}
                        />
                      );
                    })}
                  </Grid>
                  <Spacer space={30} />
                  {!basic_school_information_dto?.kyc_completed && currency === 'NGN' ? (
                    <ComplianceInfo />
                  ) : (
                    <Button
                      disabled={0.1 > totalAmount}
                      onClick={() => {
                        startPayment();
                      }}
                      height={40}
                      style={{ width: '100%' }}
                    >
                      Make Payment
                    </Button>
                  )}
                </Box>
              </Box>
            </Grid>
          </ServiceWrapper>
        </Box>
      )}

      <MakeBulkPaymentModal
        open={bulkPaymentModal}
        paymentData={paymentData}
        children={[]}
        total={total}
        close={() => setBulkPaymentModal(false)}
        isBulkTerm={true}
      />
    </Box>
  );
};

export default SessionPayment;
