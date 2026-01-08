import { Box, FlexiPagination, Loader, PageTitle, Table, Text } from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import BreadCrumbs from 'components/breadcrumb';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { StaffDto, StaffPayrollRecordDto } from 'generated';
import moment from 'moment';
import { PrintContainer } from 'pages/performance-report/components/PrintContainer';
import PrintHeader from 'pages/performance-report/components/printHeader';
import useStaffGet from 'pages/staff-management/hooks/useStaffGet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { handleError } from 'utils/utils';
import PayCard from '../components/PayCard';
import StaffCard from '../components/StaffCard';
import useGetPayrollRuns from '../hooks/useGetAllPayrollRuns';
import InfoSidesheet from '../sidesheet/InfoSidesheet';

const PayrollRun = () => {
  const { id } = useParams();

  const [infoSideSheetModal, setInfoSideSheetModal] = useState<boolean>(false);

  const [staffDetails, setStaffDetails] = useState<StaffPayrollRecordDto | undefined>(undefined);

  const [submittedBy, setSubmittedBy] = useState<StaffDto | undefined>(undefined);

  const [approvedBy, setApprovedBy] = useState<StaffDto | undefined>(undefined);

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
  } = useGetPayrollRuns();

  const selectedRun = useMemo(() => {
    if (!runs || !id) return undefined;
    return runs.find((run) => run?.id === id);
  }, [runs, id]);

  const { loadingStaff, refetchStaff, staff, fetchStaff } = useStaffGet({ id: undefined });

  useEffect(() => {
    const submittedId = selectedRun?.submitted_by;
    if (!submittedId) return;

    fetchStaff(submittedId)
      .then((data) => setSubmittedBy(data?.data))
      .catch((err) => handleError(err));
  }, [selectedRun, fetchStaff]);

  useEffect(() => {
    const approvedId = selectedRun?.approved_by;
    if (!approvedId) return;

    fetchStaff(approvedId)
      .then((data) => setApprovedBy(data?.data))
      .catch((err) => handleError(err));
  }, [selectedRun, fetchStaff]);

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
        <BreadCrumbs
          links={[{ path: `/payroll`, text: 'Payroll History' }]}
          last={selectedRun?.period ? moment(selectedRun.period).format('MMMM YYYY') : '—'}
        />
        <Box>
          <Box>
            <Text style={{ fontSize: '15px', fontWeight: '500' }}>
              {selectedRun?.period ? moment(selectedRun.period).format('MMMM YYYY') : '—'}
            </Text>
            <Box style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              {submittedBy?.first_name && submittedBy?.surname && (
                <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Text>
                    Submitted by: {submittedBy?.first_name} {submittedBy?.surname}
                  </Text>
                  <div
                    style={{
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      backgroundColor: '#D9D9D9',
                    }}
                  />
                </Box>
              )}
              {approvedBy?.first_name && approvedBy?.surname && (
                <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Text>
                    Approved by: {approvedBy?.first_name} {approvedBy?.surname}
                  </Text>
                  <div
                    style={{
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      backgroundColor: '#D9D9D9',
                    }}
                  />
                  <Text>{moment(selectedRun?.approved_date).format('DD-MM-YYYY @ HH:mm')}</Text>
                </Box>
              )}
            </Box>
          </Box>
          <Box style={{ display: 'flex', alignItems: 'center', gap: '22px', marginTop: '8px' }}>
            <StaffCard label="Total Staff" amount={selectedRun?.total_staff ?? 0} color="#9D9DB7" />
            <PayCard label="Gross Pay" amount={selectedRun?.total_gross_pay ?? 0} color="#2CDA9D" />
            <PayCard
              label="Deductions"
              amount={selectedRun?.total_deductions ?? 0}
              color="#EF7E23"
            />
            <PayCard label="Net Pay" amount={selectedRun?.total_net_pay ?? 0} color="#D81E5B" />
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
            ></Box>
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
                          {selectedRun?.staff_records && selectedRun.staff_records.length > 0 ? (
                            selectedRun.staff_records.map((record, recordIndex) => (
                              <tr key={record?.staff_id ?? recordIndex}>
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
                                <td data-label="action">
                                  <Text
                                    onClick={() => {
                                      setStaffDetails(record);
                                      setInfoSideSheetModal(true);
                                    }}
                                    style={{
                                      fontWeight: '500',
                                      fontSize: '12px',
                                      textDecoration: 'underline',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    View Details
                                  </Text>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} style={{ textAlign: 'center', padding: '16px' }}>
                                No staff records found for this payroll run.
                              </td>
                            </tr>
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
                <Box>
                  <CustomEmptyState
                    image={EmptyFolder}
                    title="Nothing to see here"
                    info="You have no data to display here, click the button below to get started."
                  />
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
        run={selectedRun}
      />
    </>
  );
};

export default PayrollRun;
