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
import { StaffPayrollRecordDto } from 'generated';
import moment from 'moment';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { handleError } from 'utils/utils';
import Cancel from '../../../assets/cancel.svg';
import Tick from '../../../assets/tick.svg';
import PayCard from '../components/PayCard';
import StaffCard from '../components/StaffCard';
import useApprovePayrollRun from '../hooks/useApprovalPayrollRun';
import useGetPayrollRuns from '../hooks/useGetAllPayrollRuns';
import useSubmitPayrollRunForApproval from '../hooks/useSubmitPayrollRunForApproval';
import CreatePayrollRunModal from '../modals/CreatePayrollRun';
import ProratedSalaryCalculatorModal from '../modals/ProratedSalaryCalculator';
import RejectPayrollRunModal from '../modals/RejectPayrollRun';
import InfoSidesheet from '../sidesheet/InfoSidesheet';

const PayrollRun = () => {
  const history = useNavigate();

  const [infoSideSheetModal, setInfoSideSheetModal] = useState<boolean>(false);

  const [staffDetails, setStaffDetails] = useState<StaffPayrollRecordDto | undefined>(undefined);

  const [openCreatePayrollRunModal, setOpenCreatePayrollRunModal] = useState(false);

  const [openRejectPayrollRunModal, setOpenRejectPayrollRunModal] = useState(false);

  const [openProratedSalaryCalculatorModal, setOpenProratedSalaryCalculatorModal] = useState(false);

  const [selectedDate, setSelectedDate] = useState(moment().startOf('month').format('YYYY-MM-DD'));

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
  } = useGetPayrollRuns(selectedDate);

  const { loading: submittingPayrollForApproval, submitForApproval } =
    useSubmitPayrollRunForApproval();

  const { approvePayrollRun, loading } = useApprovePayrollRun();

  const payrollId = runs?.[0]?.id;

  const handleSubmitForApproval = async () => {
    try {
      if (!payrollId) return;
      const res = await submitForApproval(payrollId);
      if (res?.success) {
        refetch();
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleApproval = async () => {
    try {
      if (!payrollId) return;
      const res = await approvePayrollRun(payrollId);
      if (res?.success) {
        refetch();
      }
    } catch (error) {
      handleError(error);
    }
  };

  const closeModal = () => {
    setInfoSideSheetModal(false);
  };

  const columns = [
    {
      title: 'Staff',
      dataIndex: 'staff',
      key: 'staff',
    },
    {
      title: 'Gross Pay',
      dataIndex: 'gross pay',
      key: 'gross pay',
    },
    {
      title: 'Deductions',
      dataIndex: 'deductions',
      key: 'deductions ',
    },
    {
      title: 'Net Pay',
      dataIndex: 'net pay',
      key: 'net pay',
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
        <Box>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
            <StaffCard label="Total Staff" amount={runs?.[0]?.total_staff ?? 0} color="#9D9DB7" />
            <PayCard label="Gross Pay" amount={runs?.[0]?.total_gross_pay ?? 0} color="#2CDA9D" />
            <PayCard label="Deductions" amount={runs?.[0]?.total_deductions ?? 0} color="#EF7E23" />
            <PayCard label="Net Pay" amount={runs?.[0]?.total_net_pay ?? 0} color="#D81E5B" />
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box
              pad="10px 0"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                marginTop: '20px',
              }}
            >
              <DatePicker
                label={<Text size="10px">Select Period</Text>}
                hideDay
                value={selectedDate}
                onDateChange={(date) => {
                  const momentDate = moment(date);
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
                  setSelectedDate(moment(date).startOf('month').format('YYYY-MM-DD'));
                  setPeriod(moment(date).startOf('month').format('YYYY-MM-DD'));
                }}
              />
              {runs?.[0]?.status === 'DRAFT' || runs?.[0]?.status === 'REJECTED' ? (
                <Button
                  iconLeft={<span className="saf-list-done" />}
                  onClick={handleSubmitForApproval}
                  progress={submittingPayrollForApproval}
                  disabled={!payrollId}
                  style={{ width: '190px' }}
                >
                  Submit for approval
                </Button>
              ) : (
                <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Button
                    iconLeft={<img src={Cancel} />}
                    onClick={() => setOpenRejectPayrollRunModal(true)}
                    disabled={!payrollId}
                    style={{ width: '76px', backgroundColor: '#D81E5B' }}
                  >
                    Reject
                  </Button>
                  <Button
                    iconLeft={<img src={Tick} />}
                    onClick={handleApproval}
                    progress={submittingPayrollForApproval}
                    disabled={!payrollId}
                    style={{ width: '76px' }}
                  >
                    Approve
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
          {loadingRuns ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box pad="10px 0">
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
                          {runs?.map((run, runIndex) =>
                            run?.staff_records?.map((record, recordIndex) => {
                              return (
                                <tr key={`${runIndex}-${recordIndex}`}>
                                  <td>
                                    <p
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                      }}
                                    >
                                      <Box
                                        style={{
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: '4px',
                                        }}
                                      >
                                        <span
                                          style={{
                                            width: '200px',
                                            fontWeight: '500',
                                            color: '#383A3F',
                                          }}
                                        >
                                          {record?.staff_name ?? 'N/A'}
                                          <br />
                                        </span>
                                        <span style={{ color: '#6C6C89' }}>
                                          {record?.staff_id ?? '-'}
                                        </span>
                                      </Box>
                                      <span
                                        style={{
                                          fontWeight: '600',
                                          fontSize: '10px',
                                          color: '#383A3F',
                                        }}
                                      >
                                        {(record?.staff_role ?? '').toUpperCase()}
                                        <br />
                                      </span>
                                    </p>
                                  </td>
                                  <td>
                                    <Currency amount={record?.gross_pay ?? 0} />
                                  </td>
                                  <td style={{ color: '#D81E5B' }}>
                                    -
                                    <Currency
                                      amount={
                                        record?.deductions?.reduce(
                                          (sum, deduction) => sum + (deduction?.amount ?? 0),
                                          0,
                                        ) ?? 0
                                      }
                                    />
                                  </td>
                                  <td style={{ color: '#BE7EFC' }}>
                                    <Currency amount={record?.net_pay ?? 0} />
                                  </td>
                                  <td
                                    key="action"
                                    data-label="action"
                                    style={{
                                      display:
                                        run?.status === 'DRAFT' || run?.status === 'REJECTED'
                                          ? 'flex'
                                          : undefined,
                                      alignItems:
                                        run?.status === 'DRAFT' || run?.status === 'REJECTED'
                                          ? 'center'
                                          : undefined,
                                      gap:
                                        run?.status === 'DRAFT' || run?.status === 'REJECTED'
                                          ? '8px'
                                          : undefined,
                                    }}
                                  >
                                    {run?.status === 'DRAFT' || run?.status === 'REJECTED' ? (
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
                                            setStaffDetails(record);
                                            setInfoSideSheetModal(true);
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
                                            setStaffDetails(record);
                                            setOpenProratedSalaryCalculatorModal(true);
                                          }}
                                        >
                                          <Button
                                            iconLeft={<span className="saf-calculator" />}
                                            style={{
                                              color: '#383A3F',
                                              backgroundColor: 'white',
                                              fontWeight: '500',
                                            }}
                                          >
                                            Prorate calculator
                                          </Button>
                                        </li>
                                      </DropDown>
                                    ) : (
                                      <Text
                                        onClick={() => {
                                          setStaffDetails(record);
                                          setInfoSideSheetModal(true);
                                        }}
                                        style={{
                                          fontWeight: '500',
                                          fontSize: '12px',
                                          textDecoration: 'underline',
                                        }}
                                      >
                                        View Details
                                      </Text>
                                    )}
                                  </td>
                                </tr>
                              );
                            }),
                          )}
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

      <InfoSidesheet
        open={infoSideSheetModal}
        onclose={closeModal}
        staffDetails={staffDetails}
        refetch={refetch}
        run={runs?.[0]}
      />

      <CreatePayrollRunModal
        open={openCreatePayrollRunModal}
        close={() => setOpenCreatePayrollRunModal(false)}
        refetch={refetch}
      />

      <RejectPayrollRunModal
        isOpen={openRejectPayrollRunModal}
        onClose={() => {
          setOpenRejectPayrollRunModal(false);
        }}
        deleteText="reject payroll"
        title={`Are you sure?`}
        description={`This action will return the payroll back for a redo, and will have to be submitted again for another approval.`}
        refetch={refetch}
        run={runs?.[0]}
      />

      <ProratedSalaryCalculatorModal
        open={openProratedSalaryCalculatorModal}
        close={() => setOpenProratedSalaryCalculatorModal(false)}
        staffDetails={staffDetails}
        refetch={refetch}
      />
    </>
  );
};

export default PayrollRun;
