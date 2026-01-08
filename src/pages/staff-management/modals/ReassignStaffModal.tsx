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
import useUserRolesGet from 'general-hooks/useUserRolesGet';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectRoles } from 'redux/internal-roles/selectors';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import useAssignUserRole from '../hooks/useAssignUserRole';

interface IReassignStaffModal {
  close: () => void;
  open: boolean;
  staffData: any;
  refetchStaffRoles: () => void;
}

const ReassignStaffModal = ({ open, close, staffData, refetchStaffRoles }: IReassignStaffModal) => {
  const [selectedRoles, setSelectedRoles] = useState<SelectOptionType[]>([]);

  const roles = useSelector(selectRoles);

  const { roles: staffRoles, onRefetch } = useUserRolesGet({ id: staffData?.id });

  const { assignRole, loading } = useAssignUserRole();

  const handleReassignRole = () => {
    if (!selectedRoles?.length) {
      Notify(`Please select a role`, {
        status: 'warning',
      });
      return;
    }

    const data = {
      roles: selectedRoles?.map((role) => ({ role_id: role?.value })),
      user_id: staffData?.id,
    };
    assignRole(data, onSuccess);
  };

  const onClose = () => {
    close();
    setSelectedRoles([]);
  };

  const onSuccess = () => {
    Notify(`Staff reassigned to role(s) successfully`, {
      position: 'top-right',
    });
    refetchStaffRoles();
    onClose();
  };

  const isSuperAdmin = staffRoles && staffRoles.find((role) => role.name === 'ONBOARDING_ROLE');
  const isFinanceManager = staffRoles && staffRoles.find((role) => role.name === 'Finance Manager');
  const isFeeAdmin = staffRoles && staffRoles.find((role) => role.name === 'Fees Admin');
  const isDirector = staffRoles && staffRoles.find((role) => role.name === 'DIRECTOR');

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const modiRoles = useMemo(
    () =>
      roles?.filter((role) => {
        if (role?.name === 'ONBOARDING_ROLE' && !superAdmin) {
          return false;
        }

        if (role?.name === 'Fees Admin' && !superAdmin) {
          return false;
        }

        if (role?.name === 'DIRECTOR' && !superAdmin) {
          return false;
        }

        if (role?.name === 'Finance Manager' && !superAdmin) {
          return false;
        }

        return true;
      }),
    [roles, superAdmin],
  );

  const canSave =
    superAdmin || (schoolAdmin && !isSuperAdmin && !isFinanceManager && !isFeeAdmin && !isDirector);

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={width} style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text block bold size={Theme.H5}>
            Reassign Staff
          </Text>
          <Spacer />
          <Text size={Theme.Paragraph}>Staff: {nameOrder({ data: staffData })}</Text>
        </Box>
        <Box pad="30px">
          <Select
            style={{ width: '100%' }}
            placeholder="Select role"
            isMulti
            options={modiRoles?.map((role) => ({
              label: role.name === 'ONBOARDING_ROLE' ? 'Super Admin' : role.name,
              value: role.id,
            }))}
            value={selectedRoles}
            onChange={(e) => setSelectedRoles(e)}
          />
        </Box>
        <ModalFooter>
          <Box pad="20px" style={{ display: 'flex', justifyContent: 'space-between' }}>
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
              disabled={canSave || loading}
              progress={loading}
              color={Theme.PrimaryColor}
              onClick={() => handleReassignRole()}
            >
              Reassign
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ReassignStaffModal;
