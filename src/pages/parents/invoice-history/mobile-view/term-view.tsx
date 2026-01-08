import {
  Avatar,
  Box,
  Checkbox,
  Grid,
  Loader,
  PageTitle,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import EmptyRecord from 'assets/empty_exam.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import DatePicker from 'components/datepicker';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { StudentTermInvoiceSummaryDto } from 'generated';
import moment from 'moment';
import useIsDirectPayCheck from 'pages/parents/hooks/useIsDirectPayCheck';
import { lighten } from 'polished';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MonthType, SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';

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
  showAll: boolean;
  setShowAll: (val: boolean) => void;
  sessionValue: SelectOptionType;
  setSessionValue: (val: SelectOptionType) => void;
  selectedDate: string;
  setSelectedDate: (val: string) => void;
  filteredYears: string[];
  getUniqueMonths: (invoices: StudentTermInvoiceSummaryDto[]) => MonthType[];
  checkSelectedYearInvoiceNotEmpty: () => boolean;
  sortedMonthlyInvoiceSumaries: Record<number, StudentTermInvoiceSummaryDto[]>;
}

const InvoiceviewMobile = (props: IProps) => {
  const history = useNavigate();
  const [expand, setExpand] = useState(false);
  const {
    groupedTermsBySessions,
    invoiceSummaries,
    calculateTotals,
    currentTerm,
    loading,
    studentIds,
    showAll,
    setShowAll,
    sessionValue,
    setSessionValue,
    selectedDate,
    setSelectedDate,
    filteredYears,
    getUniqueMonths,
    sortedMonthlyInvoiceSumaries,
    checkSelectedYearInvoiceNotEmpty,
  } = props;

  const { isDirectPay } = useIsDirectPayCheck();
  const isTermly = useIsTermlySetup();

  const dateArray = moment().format('MMMM, YYYY').toUpperCase().split(',');

  return (
    <Box pad="0 0 80px 0">
      <PageTitle>
        <Text bold size={Theme.H6}>
          Invoice History
        </Text>
      </PageTitle>

      <Box pad="10px">
        <Box display="flex">
          <Box>
            {isTermly ? (
              <Select
                placeholder="Select session"
                value={sessionValue}
                options={Object.keys(groupedTermsBySessions).map((item) => ({
                  label: item,
                  value: groupedTermsBySessions[item],
                }))}
                onChange={(e) => {
                  setSessionValue(e);
                  setShowAll(false);
                }}
              />
            ) : (
              <DatePicker
                label={<Text size="10px">Year</Text>}
                hideDay
                value={selectedDate}
                onDateChange={(date) =>
                  setSelectedDate(moment(date).startOf('month').toISOString())
                }
                hideMonth
              />
            )}
          </Box>
          <Box>
            <Checkbox
              checked={showAll}
              onChange={(e) => {
                e.stopPropagation();
                if (e.target.checked) {
                  setShowAll(true);
                  setSessionValue(null);
                }
              }}
              size="20px"
              label={'Show all'}
            />
          </Box>
        </Box>
      </Box>
      {loading ? (
        <Box pad="150px 0">
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : isTermly ? (
        <>
          {' '}
          {invoiceSummaries.filter(
            (summary) =>
              (sessionValue ? summary.term?.session?.id === sessionValue?.label : true) &&
              (summary.invoice_summary?.balance || 0) <= 0,
          ).length > 0 ? (
            <>
              {Object.keys(groupedTermsBySessions).map((session) => (
                <>
                  {invoiceSummaries
                    .filter((item) => item.term?.session?.id === session)
                    .find((item) => (item.invoice_summary?.balance || 0) <= 0) && (
                    <Box margin="0 20px">
                      <Text
                        block
                        size="12px"
                        style={{
                          marginTop: '20px',
                          marginBottom: '20px',
                        }}
                      >
                        {session}
                      </Text>
                    </Box>
                  )}
                  {groupedTermsBySessions[session]
                    .filter((term) =>
                      invoiceSummaries.find(
                        (item) =>
                          item.term?.term_id === term.term_id &&
                          (item?.invoice_summary?.balance || 0) <= 0,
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
                                  {term.term_id === currentTerm ? (
                                    <>
                                      <Text style={{ marginBottom: '5px' }} block>
                                        Current Term
                                      </Text>
                                      <Text bold>
                                        {term.name} - {session}
                                      </Text>
                                    </>
                                  ) : (
                                    <Text>
                                      {term.name} - {session}
                                    </Text>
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
                              pad="20px"
                              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                              align="right"
                            >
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
                                <Text size="12px">.00</Text>
                              </Text>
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
                                  <Text size="12px">.00</Text>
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
                                  <Text size="12px">.00</Text>
                                </Text>
                              </Box>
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
                                  {invoiceSummaries
                                    .filter((item) => item.term?.term_id === term.term_id)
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
                                      return (
                                        <Box
                                          onClick={() => {
                                            if (isDirectPay) {
                                              history(
                                                `/make-direct-pay/${student?.id}?session=${invSession}&term=${invTerm}`,
                                              );
                                            } else {
                                              history(
                                                `/school-fees/${student?.id}?session=${invSession}&term=${invTerm}`,
                                              );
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
                </>
              ))}
            </>
          ) : (
            <>
              <CustomEmptyState
                image={EmptyRecord}
                title="Keeping it clean, nice!!!"
                info="There are currently no unpaid invoices."
              />
            </>
          )}
        </>
      ) : (
        <>
          {invoiceSummaries.length > 0 && checkSelectedYearInvoiceNotEmpty() ? (
            <>
              {filteredYears.map((year) => (
                <>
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
                  {getUniqueMonths(sortedMonthlyInvoiceSumaries[year]).map((month) => {
                    const { totalDiscount, totalOutstanding, totalPaid } = calculateTotals(
                      sortedMonthlyInvoiceSumaries[year].filter((item) => item.month === month),
                    );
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
                                {month === dateArray[0] && String(year) === dateArray[1] ? (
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
                            pad="20px"
                            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                            align="right"
                          >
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
                              <Text size="12px">.00</Text>
                            </Text>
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
                                <Text size="12px">.00</Text>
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
                                <Text size="12px">.00</Text>
                              </Text>
                            </Box>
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
                                    return (
                                      <Box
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
                </>
              ))}
            </>
          ) : (
            <>
              <CustomEmptyState
                image={EmptyRecord}
                title="Keeping it clean, nice!!!"
                info="There are currently no unpaid invoices."
              />
            </>
          )}
        </>
      )}
    </Box>
  );
};

export default InvoiceviewMobile;
