import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import DeleteSVG from 'assets/delet-svg.svg';
import { Theme } from 'config/theme';
import { ApproveRejectPayrollRunRequest, PayrollRunDto } from 'generated';
import { useState } from 'react';
import styled from 'styled-components';
import { handleError } from 'utils/utils';
import useRejectPayrollRun from '../hooks/useRejectPayrollRun';

const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

interface IProps {
  isOpen: boolean;
  onClose: (data?: any) => void;
  isLoading?: boolean;
  title: string;
  description: string;
  deleteText?: string;
  iconColor?: string;
  buttonColor?: string;
  refetch: () => void;
  run?: PayrollRunDto;
}

const RejectPayrollRunModal = ({
  onClose,
  isOpen,
  title,
  description,
  deleteText,
  iconColor,
  buttonColor,
  refetch,
  run,
}: IProps) => {
  const [reason, setReason] = useState('');

  const { loading, rejectPayrollRun } = useRejectPayrollRun();

  const handleClose = () => {
    setReason('');
    onClose();
  };

  const payrollId = run?.id;

  const request: ApproveRejectPayrollRunRequest = {
    payroll_run_id: payrollId as string,
    rejection_reason: reason,
  };

  const handleReject = async () => {
    try {
      if (!payrollId) return;
      const res = await rejectPayrollRun(payrollId, request);
      if (res?.success) {
        refetch();
      }
      handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              {title}
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px', fontSize: '14px' }}>
              {description}
            </Text>
          </Grid>
        </Box>
        <Box
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            border: '1px solid #E5E7EB',
            borderRadius: '12px',
            padding: '16px',
            gap: '16px',
            marginLeft: '24px',
            marginRight: '24px',
            marginBottom: '24px',
          }}
        >
          <TextArea
            name="reason"
            label="reason for rejection"
            placeholder="Type your reason here"
            width="100%"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={loading}
              disabled={loading}
              color={buttonColor || Theme.PrimaryRed}
              onClick={handleReject}
            >
              Yes, {deleteText || 'Delete'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default RejectPayrollRunModal;
