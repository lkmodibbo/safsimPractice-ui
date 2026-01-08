import { Avatar, Box, SideSheet, Text } from '@flexisaf/flexibull2';
import { PayrollRunDto, StaffDto } from 'generated';
import moment from 'moment';
import useStaffGet from 'pages/staff-management/hooks/useStaffGet';
import { useEffect, useState } from 'react';
import { handleError } from 'utils/utils';
import ApproveSuccess from '../../../assets/approve-success.svg';
import Cancel from '../../../assets/cancel.svg';
import Tick from '../../../assets/tick.svg';
import Upload from '../../../assets/upload.svg';
import PayCard from '../components/PayCard';
import StaffCard from '../components/StaffCard';

type Props = {
  open: boolean;
  onclose: () => void;
  run?: PayrollRunDto | undefined;
  refetch?: any;
};

const HistorySideSheet = ({ open, onclose, refetch, run }: Props) => {
  const [submittedBy, setSubmittedBy] = useState<StaffDto | undefined>(undefined);

  const [rejectedBy, setRejectedBy] = useState<StaffDto | undefined>(undefined);

  const [modifiedBy, setModifiedBy] = useState<StaffDto | undefined>(undefined);

  const [approvedBy, setApprovedBy] = useState<StaffDto | undefined>(undefined);

  const { loadingStaff, refetchStaff, staff, fetchStaff } = useStaffGet({ id: undefined });

  useEffect(() => {
    const submittedId = run?.submitted_by;
    if (!submittedId) return;

    fetchStaff(submittedId)
      .then((data) => setSubmittedBy(data?.data))
      .catch((err) => handleError(err));
  }, [run, fetchStaff]);

  useEffect(() => {
    const rejectedId = run?.rejected_by;
    if (!rejectedId) return;

    fetchStaff(rejectedId)
      .then((data) => setRejectedBy(data?.data))
      .catch((err) => handleError(err));
  }, [run, fetchStaff]);

  useEffect(() => {
    const modifiedId = run?.modified_by;
    if (!modifiedId) return;

    fetchStaff(modifiedId)
      .then((data) => setModifiedBy(data?.data))
      .catch((err) => handleError(err));
  }, [run, fetchStaff]);

  useEffect(() => {
    const approvedId = run?.approved_by;
    if (!approvedId) return;

    fetchStaff(approvedId)
      .then((data) => setApprovedBy(data?.data))
      .catch((err) => handleError(err));
  }, [run, fetchStaff]);

  return (
    <>
      <SideSheet
        open={open}
        onClose={onclose}
        width="700px"
        style={{ overflowY: 'scroll', scrollbarWidth: 'none' }}
      >
        <Box
          pad="24px"
          style={{
            height: '100vh',
            overflowY: 'scroll',
            scrollbarWidth: 'none',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Box style={{ display: 'flex', alignItems: 'center', gap: '22px', marginTop: '8px' }}>
            <StaffCard
              label="Total Staff"
              amount={run?.total_staff ?? 0}
              color="#9D9DB7"
              size="14px"
              width="150px"
            />
            <PayCard
              label="Gross Pay"
              amount={run?.total_gross_pay ?? 0}
              color="#2CDA9D"
              size="14px"
              width="150px"
            />
            <PayCard
              label="Deductions"
              amount={run?.total_deductions ?? 0}
              color="#EF7E23"
              size="14px"
              width="150px"
            />
            <PayCard
              label="Net Pay"
              amount={run?.total_net_pay ?? 0}
              color="#D81E5B"
              size="14px"
              width="150px"
            />
          </Box>
          <Box
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '24px',
              marginTop: '30px',
            }}
          >
            <Box
              style={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Box style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Box>
                  <Avatar src={Upload} size="40px" round style={{ backgroundColor: '#383A3F' }} />
                </Box>
                <Box>
                  <Text style={{ fontWeight: '600', fontSize: '14px' }}>Payroll Submitted</Text>
                </Box>
              </Box>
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
                <Text>
                  {run?.submitted_date
                    ? moment(run?.submitted_date).format('DD-MM-YYYY')
                    : 'Payroll run has not yet been submitted for approval.'}
                </Text>
              </Box>
            </Box>

            {run?.rejected_by && (
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  width: '100%',
                  gap: '4px',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    gap: '8px',
                    width: '100%',
                    alignItems: 'center',
                  }}
                >
                  <Box style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Box>
                      <Avatar
                        src={Cancel}
                        size="40px"
                        round
                        style={{ backgroundColor: '#D81E5B' }}
                      />
                    </Box>
                    <Box>
                      <Text style={{ fontWeight: '600', fontSize: '14px' }}>Payroll Rejected</Text>
                    </Box>
                  </Box>
                  <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Text>
                      Rejected by: {rejectedBy?.first_name} {rejectedBy?.surname}
                    </Text>
                    <div
                      style={{
                        width: '4px',
                        height: '4px',
                        borderRadius: '50%',
                        backgroundColor: '#D9D9D9',
                      }}
                    />
                    <Text>
                      {run?.rejected_date && moment(run?.rejected_date).format('DD-MM-YYYY')}
                    </Text>
                  </Box>
                </Box>
                {run?.rejection_reason && (
                  <Box style={{ padding: '8px 6px', backgroundColor: '#F5F7FA' }}>
                    <Text style={{ fontWeight: '600', fontSize: '12px' }}>Reason:</Text>
                    <Text>{run?.rejection_reason}</Text>
                  </Box>
                )}
              </Box>
            )}

            {run?.modified_by && (
              <Box
                style={{
                  display: 'flex',
                  width: '100%',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Avatar src={Upload} size="40px" round style={{ backgroundColor: '#383A3F' }} />
                  </Box>
                  <Box>
                    <Text style={{ fontWeight: '600', fontSize: '14px' }}>Payroll Modified</Text>
                  </Box>
                </Box>
                <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Text>
                    Modified by: {modifiedBy?.first_name} {modifiedBy?.surname}
                  </Text>
                  <div
                    style={{
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      backgroundColor: '#D9D9D9',
                    }}
                  />
                  <Text>
                    {run?.date_modified && moment(run?.date_modified).format('DD-MM-YYYY')}
                  </Text>
                </Box>
              </Box>
            )}

            {run?.approved_by && (
              <Box
                style={{
                  display: 'flex',
                  width: '100%',
                  alignItems: 'center',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Avatar src={Tick} size="40px" round style={{ backgroundColor: '#0A77FF' }} />
                  </Box>
                  <Box>
                    <Text style={{ fontWeight: '600', fontSize: '14px' }}>Payroll Approved</Text>
                  </Box>
                </Box>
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
                  <Text>
                    {run?.approved_date && moment(run?.approved_date).format('DD-MM-YYYY')}
                  </Text>
                </Box>
              </Box>
            )}

            {run?.approved_by && (
              <Box
                style={{
                  display: 'flex',
                  width: '100%',
                  alignItems: 'center',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Avatar
                      src={ApproveSuccess}
                      size="40px"
                      round
                      style={{ backgroundColor: '#2CDA9D' }}
                    />
                  </Box>
                  <Box>
                    <Text style={{ fontWeight: '600', fontSize: '14px' }}>Payroll Finalized</Text>
                  </Box>
                </Box>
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
                  <Text>
                    {run?.approved_date && moment(run?.approved_date).format('DD-MM-YYYY')}
                  </Text>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </SideSheet>
    </>
  );
};

export default HistorySideSheet;
