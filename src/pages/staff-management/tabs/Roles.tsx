import { Avatar, Box, Button, Input, Loader, Text } from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { transparentize } from 'polished';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder } from 'utils/utils';
import useStaffRolesGet from '../hooks/useStaffRolesGet';
import AddStaffRoleModal from '../modals/AddStaffRoleModal';
import ReassignStaffModal from '../modals/ReassignStaffModal';
import RevokeStaffRoleModal from '../modals/RevokeStaffRoleModal';

export const Expand = styled.div`
  background-color: ${Theme.PrimaryFade};
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 25px;
  width: 25px;
  border-radius: 5px;
  font-size: 16px;

  & span {
    margin-top: -2px;
  }
`;

const RolesTab = () => {
  const [openRoleIds, setOpenRoleIds] = useState<any>([]);
  const [addStaffModal, setAddStaffModal] = useState(false);
  const [reassignStaffModal, setReassignStaffModal] = useState(false);
  const [revokeStaffModal, setRevokeStaffModal] = useState(false);
  const [roleData, setRoleData] = useState<any>({});
  const [staffData, setStaffData] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState('');

  const handleToggle = (roleId) => {
    if (openRoleIds.some((r) => r === roleId)) {
      setOpenRoleIds(openRoleIds.filter((id) => id !== roleId));
    } else {
      setOpenRoleIds([...openRoleIds, roleId]);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
  };

  const { staffRoles, refetch, loadingStaffRoles } = useStaffRolesGet();

  const { checkPermission } = usePermissions();
  const staffEdit_P = useMemo(() => checkPermission(PRIVILEGES.STAFF_EDIT), [checkPermission]);

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const groupByRoleName = (users) => {
    const roleMap = users?.reduce((accumulator, user) => {
      user.roles.forEach((roleObj) => {
        const roleName = roleObj.role.name;
        const roleDescription = roleObj.role.description;

        // Initialize array for the role if it doesn't exist
        if (!accumulator[roleName]) {
          accumulator[roleName] = {
            description: roleDescription,
            role: roleObj.role,
            users: [],
          };
        }

        // Add user to the corresponding role group
        accumulator[roleName].users.push({
          id: user.user_id,
          first_name: user.first_name,
          last_name: user.last_name,
          status: user.status,
          staff_id: user.staff_id,
          profile_pic: user.profile_pic,
          roles: user.roles,
        });
      });
      return accumulator;
    }, {});

    return Object.keys(roleMap).map((roleName) => ({
      role: roleMap[roleName].role,
      users: roleMap[roleName].users,
    }));
  };

  const groupedStaffRoles = groupByRoleName(staffRoles);

  const filteredRoles = groupedStaffRoles
    ?.filter((role) => role?.role?.name?.toLowerCase().includes(searchTerm))
    ?.sort((a, b) => a.role?.name?.toLowerCase().localeCompare(b.role?.name?.toLowerCase()));

  const handleAddStaff = (role) => {
    setAddStaffModal(true);
    setRoleData(role);
  };

  const handleReassignStaff = (staff) => {
    setReassignStaffModal(true);
    setStaffData(staff);
  };

  const handleRevokeStaff = (staff, role) => {
    setRevokeStaffModal(true);
    setStaffData(staff);
    setRoleData(role);
  };

  return (
    <>
      {loadingStaffRoles ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <Input name="search" placeholder="Search role" onChange={handleSearchChange} />
          {filteredRoles?.length ? (
            filteredRoles?.map((role) => {
              if (role?.role?.name === 'ONBOARDING_ROLE' && !superAdmin) {
                return null;
              }

              if (role?.role?.name === 'Fees Admin' && !superAdmin) {
                return null;
              }

              if (role?.role?.name === 'DIRECTOR' && !superAdmin) {
                return null;
              }
              if (role?.role?.name === 'Finance Manager' && !superAdmin) {
                return null;
              }

              return (
                <div key={role?.role?.id}>
                  <div
                    style={{
                      borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      margin: '20px 0 0',
                      padding: '20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Expand onClick={() => handleToggle(role?.role?.id)}>
                        <span style={{ color: Theme.PrimaryGrey, fontWeight: 'bold' }}>
                          <i
                            className={
                              openRoleIds.includes(role?.role?.id)
                                ? 'saf-arrow-up-2'
                                : 'saf-arrow-down-1'
                            }
                          />
                        </span>
                      </Expand>
                      <div style={{ marginLeft: '30px' }}>
                        <Text block bold size="16px" color={Theme.PrimaryColor}>
                          {role?.role?.name === 'ONBOARDING_ROLE'
                            ? 'Super Admin'
                            : role?.role?.name?.split('_').join(' ')}
                        </Text>
                        <div style={{ marginTop: '10px' }}>
                          <Text>{role?.role?.description}</Text>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex' }}>
                      <div
                        style={{
                          borderRadius: '5px',
                          padding: '10px',
                          backgroundColor: Theme.PrimaryFade,
                          height: '100%',
                          marginRight: '20px',
                        }}
                      >
                        <Text>
                          No. of staff:{' '}
                          <span style={{ fontWeight: 'bold' }}>
                            {role?.users?.filter(
                              (user) => !/@flexisaf\.com\s*$/.test(user?.staff_id),
                            ).length ?? 0}
                          </span>
                        </Text>
                      </div>
                      {staffEdit_P && (
                        <Button onClick={() => handleAddStaff(role?.role)}>Add staff</Button>
                      )}
                    </div>
                  </div>
                  {openRoleIds.includes(role?.role?.id)
                    ? role?.users
                        ?.sort((a, b) =>
                          a.first_name?.toLowerCase().localeCompare(b.first_name?.toLowerCase()),
                        )
                        ?.filter((user) => !/@flexisaf.com\s*$/.test(user?.staff_id))
                        ?.map((user) => (
                          <div
                            key={user?.id}
                            style={{
                              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              backgroundColor: transparentize(0.6, Theme.PrimaryFade),
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '20px 20px 20px 70px',
                              }}
                            >
                              <Avatar
                                round
                                src={user?.profile_pic}
                                size="30px"
                                name={nameOrder({ data: user })}
                              />
                              <div style={{ marginLeft: '10px' }}>
                                <Text block size="14px" color="black">
                                  {nameOrder({ data: user })}
                                </Text>
                                <div style={{ marginTop: '5px' }}>
                                  <Text>{user?.staff_id}</Text>
                                </div>
                              </div>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                borderLeft: `1px solid ${Theme.PrimaryBorderColor}`,
                                padding: '20px 20px 20px 20px',
                              }}
                            >
                              {staffEdit_P && (
                                <Button
                                  color={Theme.PrimaryFade}
                                  fontColor="black"
                                  iconLeft={<i className="saf-convertshape-2" />}
                                  spaceRight
                                  onClick={() => handleReassignStaff(user)}
                                >
                                  Reassign
                                </Button>
                              )}
                              {staffEdit_P && (
                                <Button
                                  color={transparentize(0.85, Theme.PrimaryRed)}
                                  fontColor={Theme.PrimaryRed}
                                  pad="0 5px"
                                  onClick={() => handleRevokeStaff(user, role?.role)}
                                >
                                  <i className="saf-trash" style={{ fontSize: '16px' }} />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))
                    : null}
                </div>
              );
            })
          ) : (
            <CustomEmptyState image={EmptyFolder} title="There are no staff roles." />
          )}
        </>
      )}

      <AddStaffRoleModal
        open={addStaffModal}
        close={() => setAddStaffModal(false)}
        roleData={roleData}
        refetchStaffRoles={refetch}
      />

      <ReassignStaffModal
        open={reassignStaffModal}
        close={() => setReassignStaffModal(false)}
        staffData={staffData}
        refetchStaffRoles={refetch}
      />

      <RevokeStaffRoleModal
        open={revokeStaffModal}
        close={() => setRevokeStaffModal(false)}
        staffData={staffData}
        refetchStaffRoles={refetch}
        roleData={roleData}
      />
    </>
  );
};

export default RolesTab;
