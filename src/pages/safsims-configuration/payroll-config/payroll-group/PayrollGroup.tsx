import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { Fragment } from 'react/jsx-runtime';

import Currency from 'components/Currency';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import StatusIndicator from 'components/statusIndicator';
import { PayrollGroupResponse } from 'generated';
import { useCallback, useState } from 'react';
import CreatePayrollGroup from './CreatePayrollGroup';
import useGetPayrollGroup from './hooks/useGetPayrollGroup';
import usePayrollGroup from './hooks/usePayrollGroup';

const columns = [
  {
    title: 'Name',
    dataIndex: 'title',
    key: 'title',
  },
  {
    title: 'Staff  Count',
    dataIndex: 'staff_count',
    key: 'staff_count',
  },
  {
    title: 'Calculation',
    dataIndex: 'calculation',
    key: 'calculation',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const PayrollGroup = () => {
  const [openCreateModal, setOpenCreateModal] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<PayrollGroupResponse>();

  const {
    payrollGroups,
    limit,
    loadingFetch,
    page,
    pageOptions,
    refetch,
    searchText,
    setLimit,
    setOffset,
    setSearchText,
    totalElements,
  } = useGetPayrollGroup();

  // ####### S T A R T  :   D E L E T E   L O G I C
  const { loadingSave, deletePayrollGroup } = usePayrollGroup();
  const [openDeleteModal, setOpenDeleteModal] = useState<PayrollGroupResponse>();
  const handleDelete = async () => {
    if (openDeleteModal?.id) {
      const { success } = await deletePayrollGroup({ id: openDeleteModal?.id });
      if (success) {
        refetch();
      }
    }
  };
  // ####### E N D  :   D E L E T E   L O G I C
  const handleMenu = (item: PayrollGroupResponse) => {
    return [
      {
        onClick: () => {
          setSelectedItem(item);
          setOpenCreateModal(true);
        },
        label: 'Edit',
        iconLeft: 'saf-edit-2',
        privilege: true,
      },
      {
        onClick: () => setOpenDeleteModal(item),
        label: 'Delete',
        iconLeft: 'saf-close-circle',
        privilege: true,
      },
    ].filter((item) => item.privilege);
  };

  const createCallBack = useCallback(() => {
    setOpenCreateModal(false);
    setSelectedItem(undefined);
    refetch();
  }, [refetch]);

  return (
    <div>
      <Grid default="repeat(4, 1fr)" md="repeat(3, 1fr)" sm="repeat(2, 1fr)">
        <Box
          pad="20px"
          style={{
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            borderRadius: Theme.SecondaryRadius,
          }}
        >
          <Text style={{ fontWeight: '400' }}>Total Groups</Text>
          <Text block size="28px">
            {totalElements}
          </Text>
        </Box>
      </Grid>

      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box pad="10px 0">
          <Input
            type="search"
            placeholder="Search by name or ID"
            value={searchText}
            onChange={(e) => setSearchText(e?.target?.value)}
          />
        </Box>
        <Box
          pad="10px 0"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Button onClick={() => setOpenCreateModal(true)}>Create Group</Button>
        </Box>
      </Box>
      <>
        {loadingFetch ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            {totalElements ? (
              <Fragment>
                <Table naked striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        {columns &&
                          columns.map((elem, index) => {
                            return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                          })}
                      </tr>
                    </thead>
                    <tbody>
                      {payrollGroups?.map((elem, index) => {
                        return (
                          <tr key={index}>
                            <td key="title" data-label="title">
                              <b>{elem?.name}</b> <br /> {elem?.description}
                            </td>
                            <td key="type" data-label="type">
                              <i className="saf-profile-2user" /> {elem?.staff_count ?? 0}
                            </td>
                            <td key="calculation" data-label="calculation">
                              <Currency amount={elem?.total_basic_salary ?? 0} />
                            </td>
                            <td key="status" data-label="status">
                              <StatusIndicator
                                color={elem?.status ? Theme.PrimaryGreen : Theme.PrimaryRed}
                                label={elem?.status}
                              />
                            </td>
                            <td key="action" data-label="action">
                              <DropDown
                                label={
                                  <Button
                                    color={Theme.PrimaryFade}
                                    fontColor={Theme.PrimaryGrey}
                                    pad="0 10px"
                                    icon={<i className="saf-more" />}
                                  />
                                }
                                trigger="click"
                                menuAlign="bottom right"
                                menuList={handleMenu(elem)}
                              />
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
              </Fragment>
            ) : (
              <CustomEmptyState
                image={EmptyFolder}
                title={
                  searchText
                    ? 'No record found.'
                    : 'You have no data to display here, click the button below to get started'
                }
                action={
                  <Box align="center">
                    {searchText ? null : (
                      <Button className="third_step" onClick={() => setOpenCreateModal(true)}>
                        Create Group
                      </Button>
                    )}
                  </Box>
                }
              />
            )}
          </Fragment>
        )}
      </>

      {openCreateModal ? (
        <CreatePayrollGroup
          open={openCreateModal ? true : false}
          onClose={() => setOpenCreateModal(false)}
          selectedItem={selectedItem}
          createCallBack={createCallBack}
        />
      ) : null}

      <DeleteModal
        isOpen={openDeleteModal?.id ? true : false}
        onClose={() => {
          setOpenDeleteModal(undefined);
        }}
        isLoading={loadingSave}
        onDelete={() => handleDelete()}
        deleteText="delete Payroll Group"
        title={`Delete Payroll Group`}
        description={`This action will delete ${openDeleteModal?.name}. Are you sure you want to carry on?`}
      />
    </div>
  );
};

export default PayrollGroup;
