import {
  Box,
  Checkbox,
  Grid,
  Loader,
  PageTitle,
  Select,
  Spacer,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyRecord from 'assets/empty_exam.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import DatePicker from 'components/datepicker';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import useTagManager from 'general-hooks/useTagManager';
import { StudentTermInvoiceSummaryDto } from 'generated';
import moment from 'moment';
import { darken, transparentize } from 'polished';
import { useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { MonthType } from 'utils/types';
import useChildrenInvoiceSummariesGet from '../hooks/useChildrenInvoiceSummariesGet';
import useTermAttendedByChildren from '../hooks/useTermsAttendedByChildren';
import { calculateSummaryTotals } from '../school-fees';
import StudentSummaryItem from '../school-fees/components/StudentSummaryItem';
import TermFeesGroup from '../school-fees/components/collapsible';
import InvoiceviewMobile from './mobile-view/term-view';

const InvoiceHistory = () => {
  useCurrentTermGet();
  const { submitPushEvent } = useTagManager();
  const currentTerm = useSelector(selectCurrentTerm);
  const user = useSelector(selectCurrentUser);
  const { linked_students } = user;
  const children = useMemo(() => linked_students?.map((child) => child.student), [linked_students]);
  const student_ids = useMemo(() => (children || []).map((item) => item.id), [children]);

  const { groupedTermsBySessions } = useTermAttendedByChildren({
    studentIds: student_ids || [],
  });

  const { invoiceSummaries, loading } = useChildrenInvoiceSummariesGet({
    studentIds: student_ids || [],
  });

  const sortedMonthlyInvoiceSumaries: Record<number, StudentTermInvoiceSummaryDto[]> = useMemo(
    () =>
      invoiceSummaries
        .filter((item) => (item.invoice_summary?.balance || 0) <= 0)
        .reduce((t, a) => {
          if (!t[a.year || '']) {
            t[a.year || ''] = [a];
          } else {
            t[a.year || ''] = [...t[a.year || ''], a];
          }
          return t;
        }, {}),
    [invoiceSummaries],
  );

  const { sessionValue, setSessionValue } = useGroupTermsBySessions({});

  const [showAll, setShowAll] = useState<boolean>(true);

  const sessionArray = Object.keys(groupedTermsBySessions).filter((session) =>
    sessionValue ? sessionValue?.label === session : true,
  );

  const getUniqueMonths = (invoices: StudentTermInvoiceSummaryDto[]) => {
    const months: MonthType[] = [];
    invoices
      .filter((item) => (item.invoice_summary?.balance || 0) <= 0)
      .forEach((item) => {
        if (!months.includes(item.month!)) {
          months.push(item.month!);
        }
      });
    return months;
  };

  const [selectedDate, setSelectedDate] = useState<string>(moment().startOf('month').toISOString());

  const filteredYears = Object.keys(sortedMonthlyInvoiceSumaries).filter((year) =>
    showAll ? true : moment(selectedDate).format('YYYY') === String(year),
  );

  // Check that the selected year has completely paid invoices

  const checkSelectedYearInvoiceNotEmpty = () => {
    const invoices: StudentTermInvoiceSummaryDto[] = filteredYears
      .map((year) => sortedMonthlyInvoiceSumaries[year])
      .flat()
      .filter((item) => (item.invoice_summary?.balance || 0) <= 0);
    return invoices?.length > 0;
  };

  const isTermly = useIsTermlySetup();

  const checkNotEmpty = () => {
    const session = sessionValue?.label || '';
    const arr = invoiceSummaries.filter(
      (item) => item.term?.session?.id === session && (item.invoice_summary?.balance || 0) <= 0,
    );
    return !sessionValue ? true : arr.length > 0 ? true : false;
  };
  const dateArray = moment().format('MMMM, YYYY').toUpperCase().split(',');

  useEffect(() => {
    if (user?.parent_id) {
      submitPushEvent('parentInvoiceHistoryView', 'PARENT');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Media query="(max-width: 480px)">
      {(matches) => {
        return matches ? (
          <InvoiceviewMobile
            groupedTermsBySessions={groupedTermsBySessions}
            invoiceSummaries={invoiceSummaries}
            filteredYears={filteredYears}
            sortedMonthlyInvoiceSumaries={sortedMonthlyInvoiceSumaries}
            checkSelectedYearInvoiceNotEmpty={checkSelectedYearInvoiceNotEmpty}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            getUniqueMonths={getUniqueMonths}
            loading={loading}
            calculateTotals={calculateSummaryTotals}
            currentTerm={currentTerm}
            setSessionValue={setSessionValue}
            setShowAll={setShowAll}
            showAll={showAll}
            sessionValue={sessionValue}
            studentIds={student_ids || []}
          />
        ) : (
          <Box pad="30px 36px">
            <PageTitle>
              <Text bold title="School Fees" size={Theme.H6}>
                Invoice History
              </Text>
            </PageTitle>
            <Box>
              <Grid default="max-content max-content">
                {isTermly ? (
                  <Box>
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
                  </Box>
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
              </Grid>
            </Box>
            <Box margin="30px 0 0 0">
              {loading ? (
                <>
                  <Box pad="150px 0">
                    <Loader section color={Theme.PrimaryColor} />
                  </Box>
                </>
              ) : isTermly ? (
                <>
                  {invoiceSummaries.length > 0 && sessionArray?.length > 0 && checkNotEmpty() ? (
                    <>
                      {sessionArray.map((session) => (
                        <Box key={session} style={{ marginBottom: '20px' }}>
                          {invoiceSummaries
                            .filter((item) => item.term?.session?.id === session)
                            .find((item) => (item.invoice_summary?.balance || 0) <= 0) && (
                            <Box display={'flex'}>
                              <Box margin="0 0 0 5px">
                                <Text
                                  bold
                                  block
                                  size="22px"
                                  style={{
                                    marginTop: '10px',
                                    marginBottom: '20px',
                                  }}
                                >
                                  {session}
                                </Text>
                              </Box>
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
                                    headerPad="0px 30px"
                                    label={
                                      <Box>
                                        <Grid
                                          default="max-content minmax(auto, 200px) minmax(auto, 200px) minmax(auto, 200px) auto"
                                          alignItems="center"
                                        >
                                          <Box width="300px">
                                            {term.term_id === currentTerm && (
                                              <Text block uppercase size="10px">
                                                Current Term
                                              </Text>
                                            )}
                                            <Spacer space={5} />
                                            <Text bold size="15px">
                                              {term.name} <Text size="12px"> - {session} </Text>
                                            </Text>
                                          </Box>
                                          <Box
                                            pad="25px 15px"
                                            display="flex"
                                            style={{
                                              borderRight: `1px solid ${transparentize(
                                                0.4,
                                                Theme.PrimaryBorderColor,
                                              )}`,
                                              borderLeft: `1px solid ${transparentize(
                                                0.4,
                                                Theme.PrimaryBorderColor,
                                              )}`,
                                              alginItems: 'center',
                                            }}
                                          >
                                            <Box>
                                              <Text
                                                size="10px"
                                                style={{ marginBottom: '10px' }}
                                                block
                                                uppercase
                                              >
                                                Paid
                                              </Text>
                                              <Spacer space={3} />
                                              <Text color={'#0066F5'} size="15px">
                                                <Currency amount={totalPaid} />
                                              </Text>
                                            </Box>
                                          </Box>
                                          <Box
                                            pad="25px 15px"
                                            display="flex"
                                            style={{
                                              borderRight: `1px solid ${transparentize(
                                                0.4,
                                                Theme.PrimaryBorderColor,
                                              )}`,
                                              alignItems: 'center',
                                            }}
                                          >
                                            <Box>
                                              <Text
                                                size="10px"
                                                style={{ marginBottom: '10px' }}
                                                block
                                                uppercase
                                              >
                                                Discount
                                              </Text>
                                              <Spacer space={3} />
                                              <Text size="15px">
                                                <Currency amount={totalDiscount} />
                                              </Text>
                                            </Box>
                                          </Box>
                                          <Box
                                            pad="25px 15px"
                                            display="flex"
                                            style={{
                                              borderRight: `1px solid ${transparentize(
                                                0.4,
                                                Theme.PrimaryBorderColor,
                                              )}`,
                                              alignItems: 'center',
                                            }}
                                          >
                                            <Box>
                                              <Text
                                                size="10px"
                                                style={{ marginBottom: '10px' }}
                                                block
                                                uppercase
                                              >
                                                Outstanding
                                              </Text>
                                              <Spacer space={3} />
                                              <Text color={Theme.PrimaryRed} size="15px">
                                                <Currency amount={totalOutstanding} />
                                              </Text>
                                            </Box>
                                          </Box>
                                          <Box align="center" width="200px">
                                            <Tag
                                              color={Theme.PrimaryGreen}
                                              style={{
                                                border: 'none',
                                                borderRadius: Theme.SecondaryRadius,
                                              }}
                                            >
                                              <Text color={darken(0.2, Theme.PrimaryGreen)}>
                                                {' '}
                                                Completely paid{' '}
                                              </Text>
                                            </Tag>
                                          </Box>
                                        </Grid>
                                      </Box>
                                    }
                                  >
                                    <Box>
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
                                              enableButton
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
                        title="No Paid Invoice"
                        info={`There are currently no paid invoices ${
                          sessionValue && 'for the selected session'
                        }.`}
                      />
                    </>
                  )}
                </>
              ) : (
                <>
                  {invoiceSummaries.length > 0 && checkSelectedYearInvoiceNotEmpty() ? (
                    <>
                      {filteredYears.map((year) => (
                        <Box key={year} style={{ marginBottom: '20px' }}>
                          <Box display={'flex'}>
                            <Box margin="0 0 0 5px">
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
                            </Box>
                          </Box>
                          {getUniqueMonths(sortedMonthlyInvoiceSumaries[year]).map((month) => {
                            const { totalDiscount, totalOutstanding, totalPaid } =
                              calculateSummaryTotals(
                                sortedMonthlyInvoiceSumaries[year].filter(
                                  (item) => item.month === month,
                                ),
                              );
                            return (
                              <>
                                <TermFeesGroup
                                  key={month}
                                  headerPad="0px 30px"
                                  label={
                                    <Box>
                                      <Grid
                                        default="max-content minmax(auto, 200px) minmax(auto, 200px) minmax(auto, 200px) auto"
                                        alignItems="center"
                                      >
                                        <Box width="300px">
                                          {month === dateArray[0] &&
                                            String(year) === dateArray[1] && (
                                              <Text block uppercase size="10px">
                                                Current Month
                                              </Text>
                                            )}
                                          <Spacer space={5} />
                                          <Text bold size="15px">
                                            {month}
                                          </Text>
                                        </Box>
                                        <Box
                                          pad="25px 15px"
                                          display="flex"
                                          style={{
                                            borderRight: `1px solid ${transparentize(
                                              0.4,
                                              Theme.PrimaryBorderColor,
                                            )}`,
                                            borderLeft: `1px solid ${transparentize(
                                              0.4,
                                              Theme.PrimaryBorderColor,
                                            )}`,
                                            alginItems: 'center',
                                          }}
                                        >
                                          <Box>
                                            <Text
                                              size="10px"
                                              style={{ marginBottom: '10px' }}
                                              block
                                              uppercase
                                            >
                                              Paid
                                            </Text>
                                            <Spacer space={3} />
                                            <Text color={'#0066F5'} size="15px">
                                              <Currency amount={totalPaid} />
                                            </Text>
                                          </Box>
                                        </Box>
                                        <Box
                                          pad="25px 15px"
                                          display="flex"
                                          style={{
                                            borderRight: `1px solid ${transparentize(
                                              0.4,
                                              Theme.PrimaryBorderColor,
                                            )}`,
                                            alignItems: 'center',
                                          }}
                                        >
                                          <Box>
                                            <Text
                                              size="10px"
                                              style={{ marginBottom: '10px' }}
                                              block
                                              uppercase
                                            >
                                              Discount
                                            </Text>
                                            <Spacer space={3} />
                                            <Text size="15px">
                                              <Currency amount={totalDiscount} />
                                            </Text>
                                          </Box>
                                        </Box>
                                        <Box
                                          pad="25px 15px"
                                          display="flex"
                                          style={{
                                            borderRight: `1px solid ${transparentize(
                                              0.4,
                                              Theme.PrimaryBorderColor,
                                            )}`,
                                            alignItems: 'center',
                                          }}
                                        >
                                          <Box>
                                            <Text
                                              size="10px"
                                              style={{ marginBottom: '10px' }}
                                              block
                                              uppercase
                                            >
                                              Outstanding
                                            </Text>
                                            <Spacer space={3} />
                                            <Text color={Theme.PrimaryRed} size="15px">
                                              <Currency amount={totalOutstanding} />
                                            </Text>
                                          </Box>
                                        </Box>
                                        <Box align="center" width="200px">
                                          <Tag
                                            color={Theme.PrimaryGreen}
                                            style={{
                                              border: 'none',
                                              borderRadius: Theme.SecondaryRadius,
                                            }}
                                          >
                                            <Text color={darken(0.2, Theme.PrimaryGreen)}>
                                              {' '}
                                              Completely paid{' '}
                                            </Text>
                                          </Tag>
                                        </Box>
                                      </Grid>
                                    </Box>
                                  }
                                >
                                  <Box>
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
                                            enableButton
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
                        title="No Paid Invoice"
                        info={`There are currently no paid invoices ${
                          sessionValue && 'for the selected year'
                        }.`}
                      />
                    </>
                  )}
                </>
              )}
            </Box>
          </Box>
        );
      }}
    </Media>
  );
};

export default InvoiceHistory;
