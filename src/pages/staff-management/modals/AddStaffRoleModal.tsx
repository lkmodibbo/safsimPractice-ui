import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useAcademicStaffsGet from 'general-hooks/useAcademicStaffsGet';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import useAssignUserRole from '../hooks/useAssignUserRole';

interface IAddStaffRoleModal {
  close: () => void;
  open: boolean;
  roleData: any;
  refetchStaffRoles: () => void;
}

const AddStaffRoleModal = ({ open, close, roleData, refetchStaffRoles }: IAddStaffRoleModal) => {
  const [selectedStaff, setSelectedStaff] = useState<any>();

  const { staffs } = useAcademicStaffsGet();
  const { assignRole, loading } = useAssignUserRole();

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  const assignToStaffRole = () => {
    if (!selectedStaff) {
      Notify(`Please select a staff`, {
        status: 'warning',
      });
      return;
    }

    const data = {
      roles: [{ role_id: roleData?.id }],
      user_id: selectedStaff?.value,
    };
    assignRole(data, onSuccess);
  };

  const onClose = () => {
    close();
    setSelectedStaff('');
  };

  const onSuccess = () => {
    Notify(`Staff assigned to role successfully`, {
      position: 'top-right',
    });
    refetchStaffRoles();
    onClose();
  };

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={width} style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text block bold size={Theme.H5}>
            Assign Staff
          </Text>
          <Spacer />
          <Text size={Theme.Paragraph}>Role: {roleData?.name}</Text>
        </Box>
        <Box pad="30px">
          <Select
            style={{ width: '100%' }}
            placeholder="Select staff"
            options={staffs?.map((staff) => ({
              label: nameOrder({ data: staff }),
              value: staff?.staff_ums_id,
            }))}
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e)}
          />
        </Box>
        <ModalFooter>
          <Box
            pad="20px"
            align="right"
            style={{ display: 'flex', justifyContent: 'space-between' }}
          >
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button
              disabled={loading}
              progress={loading}
              color={Theme.PrimaryColor}
              onClick={() => assignToStaffRole()}
            >
              Save & Apply
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AddStaffRoleModal;
