import { Box, Button, Grid, Input, Loader, Table, Text } from '@flexisaf/flexibull2';

import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { Fragment } from 'react/jsx-runtime';

import DeleteModal from 'components/DeleteModal/DeleteModal';
import { PayrollItemDto } from 'generated';
import { useCallback, useState } from 'react';
import CreateEntitlementModal from './CreateEntitlementModal';
import useEntitlement from './hooks/useEntitlement';
import useGetPayrollItems from './hooks/useGetPayrollItems';

const columns = [
  {
    title: 'Name',
    dataIndex: 'title',
    key: 'title',
  },
  {
    title: 'Type',
    dataIndex: 'type',
    key: 'type',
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

const PayrollItemsList = ({ type }: { type: 'ENTITLEMENT' | 'DEDUCTION' }) => {
  const [openCreateModal, setOpenCreateModal] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<PayrollItemDto>();

  const {
    items,
    loadingFetch,
    refetch,
    // limit,
    // page,
    // pageOptions,
    // searchText,
    // setLimit,
    // setOffset,
    // setSearchText,
    // totalElements,
  } = useGetPayrollItems({ type });

  const [searchText, setSearchText] = useState('');

  // ####### S T A R T  :   D E L E T E   L O G I C
  const { loadingSave, deleteEntitlement } = useEntitlement();
  const [openDeleteModal, setOpenDeleteModal] = useState<PayrollItemDto>();
  const handleDelete = async () => {
    if (openDeleteModal?.id) {
      const { success } = await deleteEntitlement(openDeleteModal?.id);
      if (success) {
        refetch();
        setOpenDeleteModal(undefined);
      }
    }
  };
  // ####### E N D  :   D E L E T E   L O G I C

  const createCallback = useCallback(() => {
    setOpenCreateModal(false);
    refetch();
    setSelectedItem(undefined);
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
          <Text style={{ fontWeight: '400' }}>Total {type?.toLocaleLowerCase()}</Text>
          <Text block size="28px">
            {items?.length}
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
          <Button
            onClick={() => {
              setOpenCreateModal(true);
              setSelectedItem(undefined);
            }}
          >
            Add {type?.toLocaleUpperCase()}
          </Button>
        </Box>
      </Box>
      <>
        {loadingFetch ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            {items?.length ? (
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
                      {items?.map((elem, index) => {
                        return (
                          <tr key={index}>
                            <td key="title" data-label="title">
                              <b>{elem?.name}</b> <br /> {elem?.description}
                            </td>
                            <td key="type" data-label="type">
                              <span
                                style={{
                                  color:
                                    elem?.calculation_type === 'PERCENTAGE'
                                      ? Theme.PrimaryOrange
                                      : Theme.PrimaryFontColor,
                                  border: `0.5px solid ${
                                    elem?.calculation_type === 'PERCENTAGE'
                                      ? Theme.PrimaryOrange
                                      : Theme.PrimaryFontColor
                                  }`,
                                  padding: `8px 10px`,
                                  borderRadius: Theme.SecondaryRadius,
                                  fontWeight: '600',
                                }}
                              >
                                {elem?.calculation_type?.replace('_', ' ')}
                              </span>
                            </td>
                            <td key="calculation" data-label="calculation">
                              {elem?.base_entitlement_name}
                            </td>
                            <td key="status" data-label="status">
                              {elem?.statutory ? 'STATUTORY' : 'OPTIONAL'}
                            </td>
                            <td key="action" data-label="action">
                              <Text
                                color={Theme.PrimaryBlue}
                                bold
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                  setOpenCreateModal(true);
                                  setSelectedItem(elem);
                                }}
                              >
                                <i className="saf-edit-2" /> Edit
                              </Text>
                              <Text
                                color={Theme.PrimaryRed}
                                bold
                                style={{ marginLeft: '10px', cursor: 'pointer' }}
                                onClick={() => setOpenDeleteModal(elem)}
                              >
                                <i className="saf-trash" /> Delete
                              </Text>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </Table>
                {/* <FlexiPagination
                  pageCounts={pageOptions}
                  itemsDisplayed
                  total={totalElements}
                  pageSize={limit}
                  onChange={(page) => {
                    setOffset(page - 1);
                  }}
                  changePageSize={({ value }) => setLimit(value)}
                  current={page}
                /> */}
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
                        Add {type?.toLocaleUpperCase()}
                      </Button>
                    )}
                  </Box>
                }
              />
            )}
          </Fragment>
        )}
      </>
      <CreateEntitlementModal
        open={openCreateModal ? true : false}
        onClose={() => setOpenCreateModal(false)}
        type={type}
        selectedItem={selectedItem}
        baseList={items}
        callback={createCallback}
        refetch={refetch}
      />

      <DeleteModal
        isOpen={openDeleteModal?.id ? true : false}
        onClose={() => {
          setOpenDeleteModal(undefined);
        }}
        isLoading={loadingSave}
        onDelete={() => handleDelete()}
        deleteText={`delete ${type?.toLocaleUpperCase()}`}
        title={`Delete ${type?.toLocaleUpperCase()}`}
        description={`This action will delete ${openDeleteModal?.name}. Are you sure you want to carry on?`}
      />
    </div>
  );
};

export default PayrollItemsList;
