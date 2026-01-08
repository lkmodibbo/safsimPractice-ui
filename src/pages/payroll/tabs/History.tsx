import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Loader,
  PageTitle,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import Currency from 'components/Currency';
import DatePicker from 'components/datepicker';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { PayrollRunDto, StaffDto } from 'generated';
import moment from 'moment';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import useStaffGet from 'pages/staff-management/hooks/useStaffGet';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { handleError } from 'utils/utils';
import useGetPayrollRuns from '../hooks/useGetAllPayrollRuns';
import CreatePayrollRunModal from '../modals/CreatePayrollRun';
import HistorySideSheet from '../sidesheet/HistorySidesheet';

const History = () => {
  const history = useNavigate();
  const [historySideSheetModal, setHistorySideSheetModal] = useState<boolean>(false);

  const [runDetails, setRunDetails] = useState<PayrollRunDto | undefined>(undefined);

  const [staffCache, setStaffCache] = useState<Record<string, StaffDto | undefined>>({});

  const [submittedBy, setSubmittedBy] = useState<StaffDto | undefined>(undefined);

  const [approvedBy, setApprovedBy] = useState<StaffDto | undefined>(undefined);

  const [openCreatePayrollRunModal, setOpenCreatePayrollRunModal] = useState(false);

  const [selectedDate, setSelectedDate] = useState(new Date());

  const [selectedYear, setSelectedYear] = useState(moment().year());

  const [selectedMonth, setSelectedMonth] = useState<
    | 'JANUARY'
    | 'FEBRUARY'
    | 'MARCH'
    | 'APRIL'
    | 'MAY'
    | 'JUNE'
    | 'JULY'
    | 'AUGUST'
    | 'SEPTEMBER'
    | 'OCTOBER'
    | 'NOVEMBER'
    | 'DECEMBER'
  >(
    moment().format('MMMM').toUpperCase() as
      | 'JANUARY'
      | 'FEBRUARY'
      | 'MARCH'
      | 'APRIL'
      | 'MAY'
      | 'JUNE'
      | 'JULY'
      | 'AUGUST'
      | 'SEPTEMBER'
      | 'OCTOBER'
      | 'NOVEMBER'
      | 'DECEMBER',
  );

  const {
    runs,
    loadingRuns,
    debouncedSearchText,
    fetchPayrollRuns,
    firstPage,
    lastPage,
    limit,
    numberOfElements,
    offset,
    page,
    pageOptions,
    refetch,
    searchText,
    setLimit,
    setOffset,
    setPage,
    setPageable,
    setSearchText,
    totalElements,
    totalPages,
    period,
    setPeriod,
  } = useGetPayrollRuns(selectedDate as unknown as 'string | undefined');

  const { loadingStaff, refetchStaff, staff, fetchStaff } = useStaffGet({ id: undefined });

  const staffCacheRef = useRef(staffCache);

  useEffect(() => {
    staffCacheRef.current = staffCache;
  }, [staffCache]);

  useEffect(() => {
    if (!runs || runs.length === 0) return;

    const uniqueIds = Array.from(
      new Set(runs.flatMap((run) => [run.submitted_by, run.approved_by]).filter(Boolean)),
    );

    uniqueIds.forEach((id) => {
      if (staffCacheRef.current[id as string]) return;
      fetchStaff(id as string)
        .then((res) => {
          setStaffCache((prev) => ({ ...prev, [id as string]: res?.data }));
        })
        .catch(handleError);
    });
  }, [runs, fetchStaff]);

  const closeModal = () => {
    setHistorySideSheetModal(false);
  };

  const columns = [
    {
      title: 'Period',
      dataIndex: 'period',
      key: 'period',
    },
    {
      title: 'Staff Count',
      dataIndex: 'staff count',
      key: 'staff count',
    },
    {
      title: 'Total Gross',
      dataIndex: 'total gross',
      key: 'total gross ',
    },
    {
      title: 'Total Deductions',
      dataIndex: 'total deductions',
      key: 'total deductions ',
    },
    {
      title: 'Total Net',
      dataIndex: 'total net',
      key: 'total net',
    },
    {
      title: 'Processed By',
      dataIndex: 'processed by',
      key: 'processed by',
    },
    {
      title: 'Approved By',
      dataIndex: 'approved by',
      key: 'total net',
    },
    {
      title: 'Actions',
      dataIndex: '',
      key: 'operations',
    },
  ];

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `Inventory`,
  });

  return (
    <>
      <Box style={{ padding: '0px 16px' }}>
        <PageTitle>
          <Text bold size={Theme.H6}>
            {' '}
            Payroll
          </Text>
        </PageTitle>
        <Box style={{ marginTop: '40px' }}>
          <DatePicker
            label={<Text size="10px">Select Period</Text>}
            hideDay
            value={selectedDate}
            onDateChange={(date) => {
              const momentDate = moment(date); // convert to moment object
              const year = momentDate.year();
              const month = momentDate.format('MMMM').toUpperCase() as
                | 'JANUARY'
                | 'FEBRUARY'
                | 'MARCH'
                | 'APRIL'
                | 'MAY'
                | 'JUNE'
                | 'JULY'
                | 'AUGUST'
                | 'SEPTEMBER'
                | 'OCTOBER'
                | 'NOVEMBER'
                | 'DECEMBER';
              setSelectedMonth(month);
              setSelectedYear(year);
              setSelectedDate(new Date(moment(date).startOf('month').format('YYYY-MM-DD')));
              setPeriod(moment(date).startOf('month').format('YYYY-MM-DD'));
            }}
          />
        </Box>
        <Box>
          {loadingRuns ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box pad="10px 0" style={{ marginTop: '60px' }}>
              {runs?.length && runs?.length > 0 ? (
                <>
                  <PrintContainer ref={componentRef}>
                    <PrintHeader className={'test'} />
                    <Table naked striped cellPad="12px 15px" style={{}}>
                      <table>
                        <thead>
                          <tr>
                            {columns &&
                              columns.map((elem, index) => {
                                return (
                                  <th key={elem.key ? elem.key : `column_${index}`}>
                                    {elem.title}
                                  </th>
                                );
                              })}
                          </tr>
                        </thead>
                        <tbody>
                          {runs?.map((run, runIndex) => {
                            return (
                              <tr key={`${runIndex}`}>
                                <td>
                                  <p>
                                    <Box>
                                      <span
                                        style={{
                                          width: '200px',
                                          fontWeight: '500',
                                          color: '#383A3F',
                                        }}
                                      >
                                        {moment(run?.period).format('MMMM YYYY')}
                                        <br />
                                      </span>
                                    </Box>
                                  </p>
                                </td>
                                <td>{run?.total_staff}</td>
                                <td style={{ color: '#383A3F' }}>
                                  <Currency amount={run?.total_gross_pay ?? 0} />
                                </td>
                                <td style={{ color: '#D81E5B' }}>
                                  -<Currency amount={run?.total_deductions ?? 0} />
                                </td>
                                <td style={{ color: '#BE7EFC' }}>
                                  <Currency amount={run?.total_net_pay ?? 0} />
                                </td>
                                <td>
                                  <p>
                                    <Box>
                                      <span
                                        style={{
                                          width: '200px',
                                          fontWeight: '500',
                                          color: '#383A3F',
                                        }}
                                      >
                                        {staffCache[run.submitted_by as string]
                                          ? `${
                                              staffCache[run.submitted_by as string]?.first_name
                                            } ${staffCache[run.submitted_by as string]?.surname}`
                                          : 'N/A'}
                                        <br />
                                        {run?.submitted_date
                                          ? moment(run?.submitted_date).format('DD-MM-YYYY')
                                          : 'Payroll run has not yet been submitted for approval.'}
                                      </span>
                                    </Box>
                                  </p>
                                </td>
                                <td>
                                  <p>
                                    <Box>
                                      <span
                                        style={{
                                          width: '200px',
                                          fontWeight: '500',
                                          color: '#383A3F',
                                        }}
                                      >
                                        {staffCache[run.approved_by as string]
                                          ? `${staffCache[run.approved_by as string]?.first_name} ${
                                              staffCache[run.approved_by as string]?.surname
                                            }`
                                          : 'N/A'}
                                        <br />
                                        {run?.approved_date
                                          ? moment(run.approved_date).format('DD-MM-YYYY')
                                          : 'Payroll run has not yet been approved.'}
                                      </span>
                                    </Box>
                                  </p>
                                </td>

                                <td
                                  key="action"
                                  data-label="action"
                                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                >
                                  <DropDown
                                    label={
                                      <Button
                                        color={Theme.PrimaryFade}
                                        fontColor={Theme.PrimaryGrey}
                                        pad="0 10px"
                                        icon={<i className="saf-more" />}
                                      />
                                    }
                                    menuAlign="bottom right"
                                  >
                                    <li
                                      onClick={() => {
                                        const url = `/payroll-run/history/details/${run?.id}`;
                                        history(url);
                                      }}
                                    >
                                      <Button
                                        iconLeft={<span className="saf-eye" />}
                                        style={{
                                          color: '#383A3F',
                                          backgroundColor: 'white',
                                          fontWeight: '500',
                                        }}
                                      >
                                        View details
                                      </Button>
                                    </li>
                                    <li
                                      onClick={() => {
                                        setRunDetails(run);
                                        setHistorySideSheetModal(true);
                                      }}
                                    >
                                      <Button
                                        iconLeft={<span className="saf-story" />}
                                        style={{
                                          color: '#383A3F',
                                          backgroundColor: 'white',
                                          fontWeight: '500',
                                        }}
                                      >
                                        View timeline
                                      </Button>
                                    </li>
                                  </DropDown>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </Table>
                    <FlexiPagination
                      pageCounts={pageOptions}
                      itemsDisplayed
                      total={totalElements}
                      pageSize={limit}
                      onChange={(page) => {
                        setOffset(page - 1);
                      }}
                      changePageSize={({ value }) => setLimit(value)}
                      current={page}
                    />
                  </PrintContainer>
                </>
              ) : (
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexDirection: 'column',
                  }}
                >
                  <CustomEmptyState
                    image={EmptyFolder}
                    title="Nothing to see here"
                    info="You have no data to display here, click the button below to get started."
                  />
                  <Box
                    pad="10px 0"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Button
                      onClick={() => {
                        setOpenCreatePayrollRunModal(true);
                      }}
                    >
                      Add Payroll Run
                    </Button>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <HistorySideSheet
        open={historySideSheetModal}
        onclose={closeModal}
        run={runDetails}
        refetch={refetch}
      />

      <CreatePayrollRunModal
        open={openCreatePayrollRunModal}
        close={() => setOpenCreatePayrollRunModal(false)}
        refetch={refetch}
      />
    </>
  );
};

export default History;
