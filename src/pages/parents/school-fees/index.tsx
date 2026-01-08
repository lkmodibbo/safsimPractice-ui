import { Badge, Box, Button, Grid, Loader, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import EmptyRecord from 'assets/empty_exam.svg';
import OutstandingStamp from 'assets/outstanding-stamp.svg';
import PaidStamp from 'assets/paid-stamp.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { BasicStudentInfo, StudentTermInvoiceSummaryDto } from 'generated';
import moment from 'moment';
import { transparentize } from 'polished';
import { useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { connect, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAllExistingTermsStart, getSessionStart } from 'redux/configuration/actions';
import {
  selectAllExistingTerms,
  selectCurrentSession,
  selectCurrentTerm,
  selectCurrentTermDescription,
  selectSchoolFeesConfig,
  selectSchoolInfo,
  selectSessionsInfo,
} from 'redux/configuration/selector';
import {
  fetchPaymentReceiptsStart,
  fetchStudentIncoiceSummaryStart,
  getBulkCheckoutInfoStart,
  handleReceiptModal,
  setActiveReceipt,
} from 'redux/invoice/actions';
import {
  selectActiveReceipt,
  selectBulkCheckoutInfo,
  selectInvoiceSummary,
  selectIsLoading,
  selectReceiptModal,
  selectReceipts,
} from 'redux/invoice/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { FIX_ANY, MonthType } from 'utils/types';
import { MonthObject, formatNumber } from 'utils/utils';
import useChildrenInvoiceSummariesGet from '../hooks/useChildrenInvoiceSummariesGet';
import useIsDirectPayCheck from '../hooks/useIsDirectPayCheck';
import useTermAttendedByChildren from '../hooks/useTermsAttendedByChildren';
import RecordBankPayment from '../modals/recordBankPayment';
import StudentSummaryItem from './components/StudentSummaryItem';
import TermFeesGroup from './components/collapsible';
import TermviewMobile from './mobile-view/payment/term-view';

const ToggleTag = styled.span`
  padding: 5px;
  background-color: ${(props) => props.color};
`;

const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 26px 22px;
  display: flex;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;

const getColor = (status) => {
  if (status.toLowerCase() === 'pending') return Theme.PrimaryOrange;
  else if (status.toLowerCase() === 'successful') return Theme.PrimaryGreen;
  else if (status.toLowerCase() === 'failed') return Theme.PrimaryRed;
  else return Theme.PrimaryBlue;
};

export const calculateSummaryTotals = (summaries: StudentTermInvoiceSummaryDto[]) => {
  const totalOutstanding = summaries.reduce((t, a) => t + (a.invoice_summary?.balance || 0), 0);
  const totalPaid = summaries.reduce((t, a) => t + (a.invoice_summary?.amount_paid || 0), 0);
  const totalDiscount = summaries.reduce((t, a) => t + (a.invoice_summary?.discount || 0), 0);
  return { totalDiscount, totalPaid, totalOutstanding };
};

type SchoolFeesProps = {
  user: FIX_ANY;
};

const SchoolFees = ({ user }: SchoolFeesProps) => {
  const history = useNavigate();
  useCurrentTermGet();

  const currentTerm = useSelector(selectCurrentTerm);
  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);

  const { linked_students } = user;

  const children = useMemo(() => linked_students?.map((child) => child.student), [linked_students]);
  const student_ids = useMemo(() => (children || []).map((item) => item.id), [children]);

  const { groupedTermsBySessions } = useTermAttendedByChildren({
    studentIds: student_ids || [],
  });

  const { invoiceSummaries, loading } = useChildrenInvoiceSummariesGet({
    studentIds: student_ids || [],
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

  const { isDirectPay } = useIsDirectPayCheck();
  const [recordPaymentModal, setRecordPaymentModal] = useState(false);

  const [students, setStudents] = useState<(Partial<BasicStudentInfo> & { amount?: number })[]>([]);
  const [offlineTermId, setOfflineTermId] = useState<string>(currentTerm || '');
  const now = moment();
  const [offlineMonthYear, setOfflineMonthYear] = useState<{ month: MonthType; year: number }>({
    month: now.format('MMMM').toUpperCase() as MonthType,
    year: parseInt(now.format('YYYY')),
  });

  const isTermly = useIsTermlySetup();

  const getUniqueMonths = (invoices: StudentTermInvoiceSummaryDto[]) => {
    const months: MonthType[] = [];
    invoices.forEach((item) => {
      if (!months.includes(item.month!)) {
        months.push(item.month!);
      }
    });
    return months;
  };

  useEffect(() => {
    setStudents(
      invoiceSummaries
        .filter((item) => item.term?.term_id === currentTerm)
        .map((item) => ({
          ...(item.invoice_summary?.student_info || {}),
          amount: item.invoice_summary?.balance || 0,
        }))
        .filter((item) => item.amount > 0),
    );
  }, [invoiceSummaries, currentTerm]);

  const dateArray = moment().format('MMMM, YYYY').toUpperCase().split(',');

  return (
    <Media query="(max-width: 480px)">
      {(matches) => {
        return matches ? (
          <TermviewMobile
            offlineTermId={offlineTermId}
            offlineMonthYear={offlineMonthYear}
            getUniqueMonths={getUniqueMonths}
            setOfflineMonthYear={setOfflineMonthYear}
            sortedMonthlyInvoiceSumaries={sortedMonthlyInvoiceSumaries}
            setOfflineTermId={setOfflineTermId}
            students={students}
            setStudents={setStudents}
            groupedTermsBySessions={groupedTermsBySessions}
            invoiceSummaries={invoiceSummaries}
            loading={loading}
            calculateTotals={calculateSummaryTotals}
            currentTerm={currentTerm}
            studentIds={student_ids || []}
          />
        ) : (
          <Box pad={`30px 36px`}>
            <PageTitle>
              <Text bold title="School Fees" size={Theme.H6}>
                School Fees
              </Text>
            </PageTitle>

            <Spacer space={20} />
            {loading ? (
              <>
                <Box pad="150px 0">
                  <Loader section color={Theme.PrimaryColor} />
                </Box>
              </>
            ) : invoiceSummaries.filter((inv) => (inv.invoice_summary?.balance || 0) > 0).length >
              0 ? (
              <>
                {/* TODO */}
                {schoolFeesConfig?.enable_manual_payment ? (
                  <InforBubble bgColor="#EEDEFE" margin="0 0 20px 0">
                    <Box display="flex" style={{ alignItems: 'center' }}>
                      <Box>
                        <Text size={Theme.H3}>
                          {' '}
                          <i className="saf-bank" />{' '}
                        </Text>
                      </Box>
                      <Box margin="0 0 0 15px">
                        <Text uppercase block size={Theme.Small} style={{ fontWeight: '700' }}>
                          {' '}
                          Record Payments Made Outside the Portal{' '}
                        </Text>
                        <Spacer space={5} />
                        <Text style={{ lineHeight: '20px' }}>
                          By recording all payments (i.e., POS, Bank Transfer, USSD) made to the
                          bank, the school can easily track your payment without any inconvenience.{' '}
                          <br />
                          Upload evidence of payment by clicking the <b>“Record Payment”</b> button.
                        </Text>
                      </Box>
                    </Box>
                    <Box>
                      <Button
                        color={Theme.PrimaryFontColor}
                        onClick={() => {
                          const newStudentList = invoiceSummaries
                            ?.filter((item) => (item.invoice_summary?.balance || 0) > 0)
                            .map((item) => ({
                              ...(item.invoice_summary?.student_info || {}),
                              amount: item.invoice_summary?.balance || 0,
                              month: item?.month,
                              year: item?.year,
                              term: item?.term,
                            }));
                          setStudents([...newStudentList]);
                          setRecordPaymentModal(!recordPaymentModal);
                        }}
                      >
                        Record Payment
                      </Button>
                    </Box>
                  </InforBubble>
                ) : null}
                {isTermly
                  ? Object.keys(groupedTermsBySessions).map((session) => (
                      <Box
                        key={session}
                        style={{
                          marginBottom: '20px',
                          borderRadius: Theme.SecondaryRadius,
                          // padding: '20px',
                          // backgroundColor: Theme.PrimaryBackground,
                        }}
                      >
                        {invoiceSummaries
                          .filter((item) => item.term?.session?.id === session)
                          .find((item) => (item.invoice_summary?.balance || 0) > 0) && (
                          <Box margin="0 0 0 5px">
                            <Text bold size="10px" style={{ color: Theme.PrimaryGrey }}>
                              SESSION
                            </Text>
                            <Box
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                margin: '10px 0',
                              }}
                            >
                              <Box>
                                <Text bold block size="22px">
                                  {session}
                                </Text>
                              </Box>

                              {/* TODO : UPDATE LOGIC ON SESSION PAYMENT */}
                              {groupedTermsBySessions[session].filter((term) =>
                                invoiceSummaries.find(
                                  (item) =>
                                    item.term?.term_id === term.term_id &&
                                    (item?.invoice_summary?.balance || 0) > 0,
                                ),
                              )?.length > 1 && (
                                <Box
                                  style={{ color: Theme.PrimaryColor, cursor: 'pointer' }}
                                  onClick={() => history(`/session-payment?session=${session}`)}
                                >
                                  <Text
                                    size="14px"
                                    style={{
                                      textDecoration: 'underline',
                                      textUnderlineOffset: '3px',
                                    }}
                                  >
                                    Make payment for entire session
                                  </Text>
                                  <i className="saf-export-3" />
                                </Box>
                              )}
                            </Box>
                          </Box>
                        )}
                        {groupedTermsBySessions[session]
                          .filter((term) =>
                            invoiceSummaries.find(
                              (item) =>
                                item.term?.term_id === term.term_id &&
                                (item?.invoice_summary?.balance || 0) > 0,
                            ),
                          )
                          .map((term) => {
                            const { totalDiscount, totalOutstanding, totalPaid } =
                              calculateSummaryTotals(
                                invoiceSummaries.filter(
                                  (item) => item.term?.term_id === term.term_id,
                                ),
                              );
                            return (
                              <>
                                <TermFeesGroup
                                  key={term.term_id}
                                  headerPad="15px 30px"
                                  hideToggle
                                  open
                                  bodyBgColor={
                                    term?.term_id === currentTerm
                                      ? Theme.PrimaryWhite
                                      : Theme.PrimaryFade
                                  }
                                  style={{
                                    backgroundColor:
                                      term?.term_id === currentTerm
                                        ? Theme.PrimaryWhite
                                        : Theme.PrimaryFade,
                                    border:
                                      term?.term_id === currentTerm
                                        ? `1px solid ${Theme.PrimaryColor}`
                                        : `1px solid ${Theme.PrimaryBorderColor}`,
                                    boxShadow:
                                      term?.term_id === currentTerm
                                        ? `0 0 0 4px ${transparentize(0.85, Theme.PrimaryColor)}`
                                        : `1px solid ${Theme.PrimaryBorderColor}`,
                                  }}
                                  label={
                                    <Box pad="10px 0">
                                      {term.term_id === currentTerm && (
                                        <Badge
                                          color={Theme.PrimaryColor}
                                          label={<Text size={Theme.Small}>Current term</Text>}
                                          style={{ padding: '2px 5px', letterSpacing: '1px' }}
                                        />
                                      )}
                                      <Spacer space={5} />
                                      <Text bold size="16px">
                                        {term.name}
                                      </Text>
                                    </Box>
                                  }
                                  extras={
                                    <Box
                                      style={{
                                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                        position: 'relative',
                                      }}
                                      pad="0 0 0 30px"
                                    >
                                      <Box
                                        style={{
                                          display: 'flex',
                                          justifyContent: 'space-between',
                                          alignItems: 'center',
                                          marginBottom: '30px',
                                          width: '100%',
                                        }}
                                      >
                                        <Box display="flex">
                                          {term.term_id === currentTerm && (
                                            <Box>
                                              <i
                                                className="saf-receipt-2-1"
                                                style={{
                                                  fontSize: '24px',
                                                  color: Theme.PrimaryGrey,
                                                  marginRight: '10px',
                                                  marginLeft: '0',
                                                  padding: '0',
                                                }}
                                              />
                                            </Box>
                                          )}
                                          <Box>
                                            <Text block size="14px">
                                              Your school fees bill
                                            </Text>
                                            <Text
                                              block
                                              bold
                                              size="32px"
                                              style={{ margin: '10px 0' }}
                                            >
                                              <Currency amount={formatNumber(totalOutstanding)} />
                                            </Text>
                                            <Text size="14px" style={{ color: Theme.PrimaryGrey }}>
                                              This is the sum total of all your children's fees
                                              including discounts
                                            </Text>
                                          </Box>
                                        </Box>
                                        {totalOutstanding > 0 && (
                                          <Box
                                            style={{
                                              position: 'relative',
                                              zIndex: 2,
                                              marginRight: '30px',
                                            }}
                                          >
                                            <Button
                                              onClick={() => {
                                                const url = isDirectPay
                                                  ? '/direct-multiple-payment'
                                                  : '/multiple-payment';
                                                history(`${url}?term=${term.term_id}`);
                                              }}
                                            >
                                              Make payment
                                            </Button>
                                          </Box>
                                        )}
                                      </Box>

                                      {totalOutstanding > 0 ? (
                                        <img
                                          src={OutstandingStamp}
                                          style={{
                                            position: 'absolute',
                                            bottom: '0',
                                            right: '0',
                                            zIndex: 1,
                                          }}
                                        />
                                      ) : (
                                        <img
                                          src={PaidStamp}
                                          style={{
                                            position: 'absolute',
                                            bottom: '0',
                                            right: '0',
                                            zIndex: 1,
                                          }}
                                        />
                                      )}
                                    </Box>
                                  }
                                >
                                  <Box pad="0 15px">
                                    <Grid default="1fr 1fr 1fr">
                                      {invoiceSummaries
                                        .filter((item) => item.term?.term_id === term.term_id)
                                        .sort((a, b) =>
                                          (
                                            a.invoice_summary?.student_info?.first_name || ''
                                          ).localeCompare(
                                            b.invoice_summary?.student_info?.first_name || '',
                                          ),
                                        )
                                        .map((summary) => (
                                          <StudentSummaryItem
                                            key={summary.invoice_summary?.student_info?.id}
                                            summary={summary}
                                            backgroundColor={Theme.PrimaryBackground}
                                          />
                                        ))}
                                    </Grid>
                                  </Box>
                                </TermFeesGroup>
                              </>
                            );
                          })}
                      </Box>
                    ))
                  : Object.keys(sortedMonthlyInvoiceSumaries)
                      .sort((a, b) => (Number(b) || 0) - (Number(a) || 0))
                      .map((year) => (
                        <Box key={year} style={{ marginBottom: '20px' }}>
                          <Box>
                            <Box margin="0 0 0 5px" display="flex" style={{ alignItems: 'center' }}>
                              <Text
                                bold
                                block
                                size="22px"
                                style={{
                                  marginTop: '10px',
                                  marginBottom: '20px',
                                }}
                              >
                                {year}
                              </Text>

                              {getUniqueMonths(sortedMonthlyInvoiceSumaries[year])?.filter(
                                (month) => {
                                  const { totalDiscount, totalOutstanding, totalPaid } =
                                    calculateSummaryTotals(
                                      sortedMonthlyInvoiceSumaries[year].filter(
                                        (item) => item.month === month,
                                      ),
                                    );
                                  return totalOutstanding > 0;
                                },
                              )?.length > 1 && (
                                <Box
                                  onClick={() => history(`/session-payment?year=${year}`)}
                                  style={{
                                    color: Theme.PrimaryColor,
                                    cursor: 'pointer',
                                    margin: 'auto 0 auto auto',
                                  }}
                                >
                                  <Text
                                    size="14px"
                                    style={{
                                      textDecoration: 'underline',
                                      textUnderlineOffset: '3px',
                                    }}
                                  >
                                    Make payment for entire year
                                  </Text>
                                  <i className="saf-export-3" />
                                </Box>
                              )}
                            </Box>
                          </Box>
                          {getUniqueMonths(sortedMonthlyInvoiceSumaries[year])
                            ?.sort((a, b) => {
                              let a_index = MonthObject[a];
                              let b_index = MonthObject[b];

                              const { totalOutstanding: a_totalOutstanding } =
                                calculateSummaryTotals(
                                  sortedMonthlyInvoiceSumaries[year].filter(
                                    (item) => item.month === a,
                                  ),
                                );
                              if (a_totalOutstanding > 0) {
                                a_index = 60 - (a_index + 20);
                              }

                              const { totalOutstanding: b_totalOutstanding } =
                                calculateSummaryTotals(
                                  sortedMonthlyInvoiceSumaries[year].filter(
                                    (item) => item.month === b,
                                  ),
                                );

                              if (b_totalOutstanding > 0) {
                                b_index = 60 - (b_index + 20);
                              }

                              if (b === dateArray[0] && year === dateArray[1].trim()) {
                                b_index = 70;
                              }

                              if (a === dateArray[0] && year === dateArray[1].trim()) {
                                a_index = 70;
                              }

                              return b_index - a_index;
                            })
                            ?.map((month, index) => {
                              const { totalDiscount, totalOutstanding, totalPaid } =
                                calculateSummaryTotals(
                                  sortedMonthlyInvoiceSumaries[year].filter(
                                    (item) => item.month === month,
                                  ),
                                );
                              const isCurrentMonth =
                                month === dateArray[0] && String(year) === dateArray[1].trim();
                              return (
                                <>
                                  <TermFeesGroup
                                    key={`${month}-${year}`}
                                    headerPad="15px 30px"
                                    hideToggle
                                    open
                                    bodyBgColor={
                                      isCurrentMonth ? Theme.PrimaryWhite : Theme.PrimaryFade
                                    }
                                    style={{
                                      backgroundColor: isCurrentMonth
                                        ? Theme.PrimaryWhite
                                        : Theme.PrimaryFade,
                                      border: isCurrentMonth
                                        ? `1px solid ${Theme.PrimaryColor}`
                                        : `1px solid ${Theme.PrimaryBorderColor}`,
                                      boxShadow: isCurrentMonth
                                        ? `0 0 0 4px ${transparentize(0.85, Theme.PrimaryColor)}`
                                        : `1px solid ${Theme.PrimaryBorderColor}`,
                                    }}
                                    label={
                                      <Box pad="10px 0">
                                        {isCurrentMonth && (
                                          <Badge
                                            color={Theme.PrimaryColor}
                                            label={<Text size={Theme.Small}>Current Month</Text>}
                                            style={{ padding: '2px 5px', letterSpacing: '1px' }}
                                          />
                                        )}
                                        <Spacer space={5} />
                                        <Text bold size="16px">
                                          {month}
                                        </Text>
                                      </Box>
                                    }
                                    extras={
                                      <Box
                                        style={{
                                          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                          position: 'relative',
                                        }}
                                        pad="0 0 0 30px"
                                      >
                                        <Box
                                          style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: '30px',
                                            width: '100%',
                                          }}
                                        >
                                          <Box display="flex">
                                            {isCurrentMonth && (
                                              <Box>
                                                <i
                                                  className="saf-receipt-2-1"
                                                  style={{
                                                    fontSize: '24px',
                                                    color: Theme.PrimaryGrey,
                                                    marginRight: '10px',
                                                    marginLeft: '0',
                                                    padding: '0',
                                                  }}
                                                />
                                              </Box>
                                            )}
                                            <Box>
                                              <Text block size="14px">
                                                Your school fees bill
                                              </Text>
                                              <Text
                                                block
                                                bold
                                                size="32px"
                                                style={{ margin: '10px 0' }}
                                              >
                                                <Currency amount={formatNumber(totalOutstanding)} />
                                              </Text>
                                              <Text
                                                size="14px"
                                                style={{ color: Theme.PrimaryGrey }}
                                              >
                                                This is the sum total of all your children's fees
                                                including discounts
                                              </Text>
                                            </Box>
                                          </Box>
                                          {totalOutstanding > 0 && (
                                            <Box
                                              style={{
                                                position: 'relative',
                                                zIndex: 2,
                                                marginRight: '30px',
                                              }}
                                            >
                                              {(student_ids || []).length > 1 && (
                                                <>
                                                  {schoolFeesConfig?.enable_manual_payment ? (
                                                    <Button
                                                      spaceRight
                                                      pale
                                                      color={Theme.PrimaryFontColor}
                                                      fontColor={Theme.PrimaryFontColor}
                                                      onClick={() => {
                                                        const newStudentList =
                                                          sortedMonthlyInvoiceSumaries[year]
                                                            .filter(
                                                              (item) =>
                                                                item.month === month &&
                                                                (item.invoice_summary?.balance ||
                                                                  0) > 0,
                                                            )
                                                            .map((item) => ({
                                                              ...(item.invoice_summary
                                                                ?.student_info || {}),
                                                              amount:
                                                                item.invoice_summary?.balance || 0,
                                                              month: item?.month,
                                                              year: item?.year,
                                                              term: item?.term,
                                                            }));
                                                        setStudents([...newStudentList]);
                                                        setOfflineMonthYear({
                                                          month,
                                                          year: parseInt(year),
                                                        });
                                                        setRecordPaymentModal(!recordPaymentModal);
                                                      }}
                                                    >
                                                      Record Payment
                                                    </Button>
                                                  ) : null}

                                                  <Button
                                                    onClick={() => {
                                                      const url = isDirectPay
                                                        ? '/direct-multiple-payment'
                                                        : '/multiple-payment';
                                                      history(
                                                        `${url}?month=${month}&year=${year}&term=${currentTerm}`,
                                                      );
                                                    }}
                                                  >
                                                    Make payment
                                                  </Button>
                                                </>
                                              )}
                                            </Box>
                                          )}
                                        </Box>

                                        {totalOutstanding > 0 ? (
                                          <img
                                            src={OutstandingStamp}
                                            style={{
                                              position: 'absolute',
                                              bottom: '0',
                                              right: '0',
                                              zIndex: 1,
                                            }}
                                          />
                                        ) : (
                                          <img
                                            src={PaidStamp}
                                            style={{
                                              position: 'absolute',
                                              bottom: '0',
                                              right: '0',
                                              zIndex: 1,
                                            }}
                                          />
                                        )}
                                      </Box>
                                    }
                                  >
                                    <Box pad="0 15px">
                                      <Grid default="1fr 1fr 1fr">
                                        {sortedMonthlyInvoiceSumaries[year]
                                          .filter((item) => item.month === month)
                                          .sort((a, b) =>
                                            (
                                              a.invoice_summary?.student_info?.first_name || ''
                                            ).localeCompare(
                                              b.invoice_summary?.student_info?.first_name || '',
                                            ),
                                          )
                                          .map((summary) => (
                                            <StudentSummaryItem
                                              key={summary.invoice_summary?.student_info?.id}
                                              summary={summary}
                                            />
                                          ))}
                                      </Grid>
                                    </Box>
                                  </TermFeesGroup>
                                </>
                              );
                            })}
                        </Box>
                      ))}
              </>
            ) : (
              <>
                <CustomEmptyState
                  image={EmptyRecord}
                  title="Keeping it clean, nice!!!"
                  info="There are currently no unpaid invoices."
                  action={<Button>View invoice history</Button>}
                />
              </>
            )}
            <RecordBankPayment
              open={recordPaymentModal}
              close={() => {
                setStudents([]);
                setOfflineTermId('');
                setRecordPaymentModal(!recordPaymentModal);
              }}
              termId={offlineTermId}
              monthYear={offlineMonthYear}
              students={students}
            />
          </Box>
        );
      }}
    </Media>
  );
};

const mapStateToProps = createStructuredSelector({
  user: selectCurrentUser,
  sessionsInfo: selectSessionsInfo,
  isLoading: selectIsLoading,
  invoiceSummary: selectInvoiceSummary,
  receiptModal: selectReceiptModal,
  listOfReceipts: selectReceipts,
  activeReceipt: selectActiveReceipt,
  schoolInfo: selectSchoolInfo,
  currentSession: selectCurrentSession,
  currentTerm: selectCurrentTerm,
  allExistingTerms: selectAllExistingTerms,
  bulkPaymentInfo: selectBulkCheckoutInfo,
  currentTermName: selectCurrentTermDescription,
});

const mapDispatchToProps = (dispatch) => ({
  getSessions: (data) => dispatch(getSessionStart(data)),
  getStudentInvoiceSummary: (id) => dispatch(fetchStudentIncoiceSummaryStart(id)),
  handleReceiptModal: (data) => dispatch(handleReceiptModal(data)),
  setActiveReceipt: (data) => dispatch(setActiveReceipt(data)),
  fetchPaymentReceipts: (data) => dispatch(fetchPaymentReceiptsStart(data)),
  fetchAllExistingTerms: () => dispatch(fetchAllExistingTermsStart()),
  getBulkPaymentInfo: (data) => dispatch(getBulkCheckoutInfoStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(SchoolFees);
