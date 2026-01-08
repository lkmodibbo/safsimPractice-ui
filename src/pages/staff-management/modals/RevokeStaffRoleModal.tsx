import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import DeleteSVG from 'assets/delet-svg.svg';
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import useAssignUserRole from '../hooks/useAssignUserRole';

interface IRevokeStaffModal {
  close: () => void;
  open: boolean;
  staffData: any;
  refetchStaffRoles: () => void;
  roleData: any;
}

const RevokeStaffRoleModal = ({
  close,
  open,
  staffData,
  refetchStaffRoles,
  roleData,
}: IRevokeStaffModal) => {
  const { assignRole, loading } = useAssignUserRole();

  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  const handleDelete = () => {
    const data = {
      roles: staffData?.roles
        ?.filter((role) => role?.role?.id !== roleData?.id)
        ?.map((role) => ({ role_id: role?.role?.id })),
      user_id: staffData?.id,
    };
    assignRole(data, onSuccess);
  };

  const onSuccess = () => {
    Notify(`Staff role revoked successfully`, {
      position: 'top-right',
    });
    refetchStaffRoles();
    close();
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width} style={{ backgroundColor: '#fff' }}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              Revoke Staff
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would revoke the {roleData?.name?.split('_').join(' ')} role privilege for{' '}
              <strong>
                <b>{nameOrder({ data: staffData })}</b>.
              </strong>{' '}
              <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              pale
              onClick={close}
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              spaceRight
            >
              Cancel
            </Button>
            <Button
              progress={loading}
              disabled={loading}
              color={Theme.PrimaryRed}
              onClick={() => handleDelete()}
            >
              Yes, Revoke Staff
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default RevokeStaffRoleModal;
