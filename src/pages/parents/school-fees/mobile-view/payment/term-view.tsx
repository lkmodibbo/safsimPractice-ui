import {
  Avatar,
  Badge,
  Box,
  Button,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import EmptyRecord from 'assets/empty_exam.svg';
import OutstandingStamp from 'assets/outstanding-stamp.svg';
import PaidStamp from 'assets/paid-stamp-mobile.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { BasicStudentInfo, StudentTermInvoiceSummaryDto, TermDto } from 'generated';
import moment from 'moment';
import useIsDirectPayCheck from 'pages/parents/hooks/useIsDirectPayCheck';
import { lighten } from 'polished';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectSchoolFeesConfig } from 'redux/configuration/selector';
import styled from 'styled-components';
import { MonthType } from 'utils/types';
import { formatNumber, MonthObject, nameOrder } from 'utils/utils';
import StudentSummaryItem from '../../components/StudentSummaryItem';
import RecordBankPaymentMobile from './modals/recordBankPaymentMobile';

const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 22px 20px;
  display: block;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;

interface IProps {
  groupedTermsBySessions: any;
  invoiceSummaries: StudentTermInvoiceSummaryDto[];
  loading?: boolean;
  calculateTotals: (summaries: StudentTermInvoiceSummaryDto[]) => {
    totalDiscount: number;
    totalPaid: number;
    totalOutstanding: number;
  };
  currentTerm: string;
  studentIds: string[];
  offlineTermId: string;
  setOfflineTermId: (data: string) => void;
  students: (Partial<BasicStudentInfo> & {
    amount?: number | undefined;
    amountToPay?: number;
    month?: MonthType;
    year?: number;
    term?: TermDto;
  })[];
  setStudents: (data: any) => void;
  offlineMonthYear: {
    month: MonthType;
    year: number;
  };
  getUniqueMonths: (invoices: StudentTermInvoiceSummaryDto[]) => MonthType[];
  setOfflineMonthYear: (data: { month: MonthType; year: number }) => void;
  sortedMonthlyInvoiceSumaries: Record<number, StudentTermInvoiceSummaryDto[]>;
}

const TermviewMobile = (props: IProps) => {
  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);
  const history = useNavigate();
  const [expand, setExpand] = useState(false);
  const [recordPaymentModal, setRecordPaymentModal] = useState(false);
  const {
    groupedTermsBySessions,
    invoiceSummaries,
    calculateTotals,
    currentTerm,
    loading,
    studentIds,
    setOfflineTermId,
    students,
    offlineTermId,
    setStudents,
    offlineMonthYear,
    setOfflineMonthYear,
    getUniqueMonths,
    sortedMonthlyInvoiceSumaries,
  } = props;

  const { isDirectPay } = useIsDirectPayCheck();
  const isTermly = useIsTermlySetup();

  const dateArray = moment().format('MMMM, YYYY').toUpperCase().split(',');

  return (
    <Box pad="0 0 80px 0">
      <PageTitle>
        <Text bold size={Theme.H6}>
          School Fees
        </Text>
      </PageTitle>
      {loading ? (
        <Box pad="150px 0">
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : invoiceSummaries.filter((summary) => (summary.invoice_summary?.balance || 0) > 0).length >
        0 ? (
        <>
          {/* TODO */}
          {schoolFeesConfig?.enable_manual_payment ? (
            <InforBubble bgColor="#EEDEFE" margin="0 20px 20px">
              <Box>
                <Box>
                  <Text size={Theme.H3}>
                    {' '}
                    <i className="saf-bank" />{' '}
                  </Text>
                </Box>
                <Box margin="10px 0 0 5px">
                  <Text uppercase block size={Theme.Paragraph} style={{ fontWeight: '700' }}>
                    {' '}
                    Record Payments Made Outside the Portal{' '}
                  </Text>
                  <Spacer space={5} />
                  <Text style={{ lineHeight: '1.5' }}>
                    By recording all payments (i.e., POS, Bank Transfer, USSD) made to the bank, the
                    school can easily track your payment without any inconvenience. Upload evidence
                    of payment by clicking the <b>“Record bank payment”</b> button.
                  </Text>
                  <Box margin="15px 0 0">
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
                      Record bank payment
                    </Button>
                  </Box>
                </Box>
              </Box>
            </InforBubble>
          ) : null}
          {isTermly
            ? Object.keys(groupedTermsBySessions).map((session) => (
                <>
                  {invoiceSummaries
                    .filter((item) => item.term?.session?.id === session)
                    .find((item) => (item.invoice_summary?.balance || 0) > 0) && (
                    <Box margin="20px 20px">
                      <Text uppercase bold size="10px" style={{ color: Theme.PrimaryGrey }}>
                        Session
                      </Text>
                      <Box
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginTop: '10px',
                          marginBottom: '20px',
                        }}
                      >
                        <Text block size="14px" bold>
                          {session}
                        </Text>

                        {/* TODO : Update the Logic */}
                        {groupedTermsBySessions[session].filter((term) =>
                          invoiceSummaries.find(
                            (item) =>
                              item.term?.term_id === term.term_id &&
                              (item?.invoice_summary?.balance || 0) > 0,
                          ),
                        )?.length > 1 && (
                          <Box
                            margin="0 0 0 5px"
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
                      const { totalDiscount, totalOutstanding, totalPaid } = calculateTotals(
                        invoiceSummaries.filter((item) => item.term?.term_id === term.term_id),
                      );
                      return (
                        <Box pad="10px 20px">
                          <Box
                            style={{
                              borderRadius: Theme.SecondaryRadius,
                              border: `1px solid ${
                                term.term_id === currentTerm ? 'black' : Theme.PrimaryBorderColor
                              }`,
                              backgroundColor:
                                term.term_id === currentTerm
                                  ? Theme.PrimaryWhite
                                  : Theme.PrimaryFade,
                            }}
                          >
                            <Box>
                              <Box
                                pad="20px"
                                display="flex"
                                style={{
                                  alignItems: 'center',
                                }}
                              >
                                <Box width="100%">
                                  {term.term_id === currentTerm ? (
                                    <>
                                      <Text style={{ marginBottom: '5px' }} block>
                                        <Badge color={Theme.PrimaryBlue} label="Current term" />
                                      </Text>
                                      <Box
                                        style={{ display: 'flex', justifyContent: 'space-between' }}
                                      >
                                        <Text bold size="16px">
                                          {term.name}
                                        </Text>
                                      </Box>
                                    </>
                                  ) : (
                                    <Box
                                      style={{ display: 'flex', justifyContent: 'space-between' }}
                                    >
                                      <Text bold size="16px">
                                        {term.name}
                                      </Text>
                                    </Box>
                                  )}
                                </Box>
                              </Box>
                            </Box>

                            <Box
                              style={{
                                borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                position: 'relative',
                              }}
                              pad="15px"
                            >
                              <Box
                                style={{
                                  marginBottom: '30px',
                                  width: '100%',
                                }}
                              >
                                <Box>
                                  {term.term_id === currentTerm && (
                                    <Box>
                                      <i
                                        className="saf-receipt-2-1"
                                        style={{
                                          fontSize: '24px',
                                          color: Theme.PrimaryGrey,
                                          padding: '0',
                                        }}
                                      />
                                    </Box>
                                  )}
                                  <Box margin="10px 5px">
                                    <Text block size="14px">
                                      Your school fees bill
                                    </Text>
                                    <Text block bold size="32px" style={{ margin: '10px 0' }}>
                                      <Currency amount={formatNumber(totalOutstanding)} />
                                    </Text>
                                    <Text size="14px" style={{ color: Theme.PrimaryGrey }}>
                                      This is the sum total of all your children's fees including
                                      discounts
                                    </Text>
                                  </Box>
                                </Box>
                                {totalOutstanding > 0 && (
                                  <Box
                                    style={{
                                      position: 'relative',
                                      zIndex: 2,
                                      margin: '15px 30px 0 5px',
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
                            <Box
                              pad="20px"
                              style={{
                                borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                justifyContent: 'space-between',
                              }}
                            >
                              {invoiceSummaries
                                ?.filter((item) => item.term?.term_id === term.term_id)
                                ?.sort((a, b) =>
                                  (a.invoice_summary?.student_info?.first_name || '').localeCompare(
                                    b.invoice_summary?.student_info?.first_name || '',
                                  ),
                                )
                                ?.map((summary) => (
                                  <StudentSummaryItem
                                    key={summary.invoice_summary?.student_info?.id}
                                    summary={summary}
                                    backgroundColor={Theme.PrimaryBackground}
                                  />
                                ))}
                            </Box>

                            {/* <Box height="15px" background="#ECECEC"></Box> */}
                          </Box>
                        </Box>
                      );
                    })}
                </>
              ))
            : Object.keys(sortedMonthlyInvoiceSumaries)
                .sort((a, b) => (Number(b) || 0) - (Number(a) || 0))
                .map((year) => (
                  <React.Fragment key={year}>
                    <Box margin="0 20px">
                      <Text
                        block
                        size="12px"
                        style={{
                          marginTop: '20px',
                          marginBottom: '20px',
                        }}
                      >
                        {year}
                      </Text>
                    </Box>
                    {getUniqueMonths(sortedMonthlyInvoiceSumaries[year])
                      ?.sort((a, b) => {
                        let a_index = MonthObject[a];
                        let b_index = MonthObject[b];

                        const { totalOutstanding: a_totalOutstanding } = calculateTotals(
                          sortedMonthlyInvoiceSumaries[year].filter((item) => item.month === a),
                        );
                        if (a_totalOutstanding > 0) {
                          a_index = 60 - (a_index + 20);
                        }

                        const { totalOutstanding: b_totalOutstanding } = calculateTotals(
                          sortedMonthlyInvoiceSumaries[year].filter((item) => item.month === b),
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
                      ?.map((month) => {
                        const { totalDiscount, totalOutstanding, totalPaid } = calculateTotals(
                          sortedMonthlyInvoiceSumaries[year].filter((item) => item.month === month),
                        );
                        const isCurrentMonth =
                          month === dateArray[0] && String(year) === dateArray[1].trim();
                        return (
                          <Box pad="10px 20px">
                            <Box
                              style={{
                                borderRadius: Theme.PrimaryRadius,
                                border: `1px solid ${Theme.PrimaryBorderColor}`,
                              }}
                            >
                              <Box>
                                <Box
                                  pad="20px"
                                  display="flex"
                                  style={{
                                    borderBottom: `1px dashed ${Theme.PrimaryBorderColor}`,
                                    alignItems: 'center',
                                  }}
                                >
                                  <Box width="73%">
                                    {isCurrentMonth ? (
                                      <>
                                        <Text style={{ marginBottom: '5px' }} block>
                                          Current Month
                                        </Text>
                                        <Text bold>{month}</Text>
                                      </>
                                    ) : (
                                      <Text>{month}</Text>
                                    )}
                                  </Box>
                                  <Box align="right" width="27%">
                                    {expand ? (
                                      <Box
                                        pad="8px"
                                        background={Theme.PrimaryFadedBlue}
                                        style={{
                                          border: `1px solid ${Theme.PrimaryGrey}`,
                                          borderRadius: Theme.PrimaryRadius,
                                          width: 'auto',
                                        }}
                                        onClick={() => setExpand(!expand)}
                                        align="center"
                                      >
                                        <Text>Collapse</Text>
                                      </Box>
                                    ) : (
                                      <Box
                                        pad="8px"
                                        background={Theme.PrimaryFadedBlue}
                                        style={{
                                          border: `1px solid ${Theme.PrimaryGrey}`,
                                          borderRadius: Theme.PrimaryRadius,
                                          width: 'auto',
                                        }}
                                        onClick={() => setExpand(!expand)}
                                        align="center"
                                      >
                                        <Text>Expand</Text>
                                      </Box>
                                    )}
                                  </Box>
                                </Box>
                              </Box>
                              <Box
                                display="flex"
                                pad="20px"
                                style={{
                                  borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                  justifyContent: 'space-between',
                                }}
                              >
                                {schoolFeesConfig?.enable_manual_payment ? (
                                  <Button
                                    pale
                                    color={Theme.PrimaryFontColor}
                                    fontColor={Theme.PrimaryFontColor}
                                    onClick={() => {
                                      const newStudentList = sortedMonthlyInvoiceSumaries[year]
                                        .filter(
                                          (item) =>
                                            item.month === month &&
                                            (item.invoice_summary?.balance || 0) > 0,
                                        )
                                        .map((item) => ({
                                          ...(item.invoice_summary?.student_info || {}),
                                          amount: item.invoice_summary?.balance || 0,
                                          month: item?.month,
                                          year: item?.year,
                                          term: item?.term,
                                        }));
                                      setStudents([...newStudentList]);
                                      setOfflineMonthYear({ month, year: parseInt(year) });
                                      setRecordPaymentModal(!recordPaymentModal);
                                    }}
                                  >
                                    Record Payment
                                  </Button>
                                ) : null}
                                <Box align="right">
                                  <Text uppercase block size="10px">
                                    paid
                                  </Text>
                                  <Spacer space={6} />
                                  <Text size="16px" color="#0066F5">
                                    <Currency
                                      amount={totalPaid}
                                      color={'#0066F5'}
                                      // nairaColor={lighten(0.3, '#0066F5')}
                                    />
                                    {/* <Text size="12px">.00</Text> */}
                                  </Text>
                                </Box>
                              </Box>
                              <Box pad="20px 20px 10px" display="flex">
                                <Box
                                  pad="0 20px 0 0"
                                  width="50%"
                                  align="right"
                                  style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
                                >
                                  <Text uppercase block size="10px">
                                    discount
                                  </Text>
                                  <Spacer space={6} />
                                  <Text size="16px" color={Theme.PrimaryFontColor}>
                                    <Currency
                                      amount={totalDiscount}
                                      color={Theme.PrimaryFontColor}
                                      // nairaColor={lighten(0.3, Theme.PrimaryFontColor)}
                                    />
                                    {/* <Text size="12px">.00</Text> */}
                                  </Text>
                                </Box>
                                <Box width="50%" align="right">
                                  <Text uppercase block size="10px">
                                    outstanding
                                  </Text>
                                  <Spacer space={6} />
                                  <Text size="16px" color={Theme.PrimaryRed}>
                                    <Currency
                                      amount={totalOutstanding}
                                      color={Theme.PrimaryRed}
                                      // nairaColor={lighten(0.3, Theme.PrimaryRed)}
                                    />
                                    {/* <Text size="12px">.00</Text> */}
                                  </Text>
                                </Box>
                              </Box>
                              <Box
                                pad=" 10px 20px 20px"
                                align="center"
                                style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                              >
                                {studentIds.length > 1 && (
                                  <Button
                                    onClick={() => {
                                      const url = isDirectPay
                                        ? '/direct-multiple-payment'
                                        : '/multiple-payment';
                                      history(`${url}?month=${month}&year=${year}`);
                                    }}
                                    style={{ width: '100%' }}
                                  >
                                    Make payment for all children
                                  </Button>
                                )}
                              </Box>

                              {expand ? (
                                <Box>
                                  <Box
                                    display="flex"
                                    background={lighten(0.25, Theme.PrimaryGrey)}
                                    style={{ alignItems: 'center' }}
                                    pad="20px"
                                  >
                                    <Box margin="0 0 0 5px">
                                      <Text>Tap on any child to open up their invoice</Text>
                                    </Box>
                                  </Box>
                                  <Box>
                                    {sortedMonthlyInvoiceSumaries[year]
                                      .filter((item) => item.month === month)
                                      .sort((a, b) =>
                                        (
                                          a.invoice_summary?.student_info?.first_name || ''
                                        ).localeCompare(
                                          b.invoice_summary?.student_info?.first_name || '',
                                        ),
                                      )
                                      .map((summary) => {
                                        const student = summary.invoice_summary?.student_info;
                                        const invTerm = summary.term?.term_id;
                                        const invSession = summary.term?.session?.id;
                                        const invMonth = summary?.month;
                                        const invYear = summary?.year;
                                        return (
                                          <Box
                                            onClick={() => {
                                              if (summary.invoice_summary?.balance) {
                                                if (isDirectPay) {
                                                  history(
                                                    `/make-direct-pay/${student?.id}?session=${invSession}&term=${invTerm}&month=${invMonth}&year=${invYear}`,
                                                  );
                                                } else {
                                                  history(
                                                    `/school-fees/${student?.id}?session=${invSession}&term=${invTerm}&month=${invMonth}&year=${invYear}`,
                                                  );
                                                }
                                              }
                                            }}
                                            key={summary.invoice_summary?.student_info?.id}
                                            pad="20px"
                                            style={{
                                              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                              cursor: 'pointer',
                                            }}
                                          >
                                            <Grid sm="1fr 1fr" alignItems="center">
                                              <Box
                                                style={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  cursor: 'pointer',
                                                }}
                                              >
                                                <Avatar
                                                  src={student?.profile_picture}
                                                  name={nameOrder({ data: student })}
                                                  round
                                                  size="30px"
                                                />
                                                <Text style={{ marginLeft: '5px' }}>
                                                  {nameOrder({ data: student })}
                                                </Text>
                                              </Box>
                                              <Box align="right">
                                                <Text uppercase block size="10px">
                                                  outstanding
                                                </Text>
                                                <Text color={Theme.PrimaryRed}>
                                                  <Currency
                                                    amount={summary.invoice_summary?.balance || 0}
                                                  />
                                                  <Text size="11px">.00</Text>
                                                </Text>
                                              </Box>
                                            </Grid>
                                          </Box>
                                        );
                                      })}
                                  </Box>
                                </Box>
                              ) : null}
                              {/* <Box height="15px" background="#ECECEC"></Box> */}
                            </Box>
                          </Box>
                        );
                      })}
                  </React.Fragment>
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
      <RecordBankPaymentMobile
        open={recordPaymentModal}
        close={() => {
          setStudents([]);
          setOfflineTermId('');
          setRecordPaymentModal(!recordPaymentModal);
        }}
        termId={offlineTermId}
        students={students}
        monthYear={offlineMonthYear}
      />
    </Box>
  );
};

export default TermviewMobile;
