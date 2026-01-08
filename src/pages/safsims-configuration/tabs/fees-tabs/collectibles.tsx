import { Box, Button, Grid, Input, Loader, Table, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { PayableItemDto } from 'generated';
import DeleteItemModal from 'pages/safsims-configuration/modals/deletePayableItemModal';
import { Fragment, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchPayableItemsStart } from 'redux/configuration/actions';
import useCollectibles from './../hooks/useCollectibles';
import AddCollectibles from './modal/addCollectibles';

const Collectibles = () => {
  const [openModal, setOpenModal] = useState(false);
  const [deletePayableItemModal, setDeletePayableItemModal] = useState(false);
  const [currentData, setCurrentData] = useState<PayableItemDto | null>(null);
  const history = useNavigate();
  const dispatch = useDispatch();

  const {
    collectibles,
    loading,
    setSearchText,
    createCollectibles,
    editCollectibles,
    buttonLoading,
    deleteCollectibles,
  } = useCollectibles();

  return (
    <Box margin="20px 0">
      <Grid default="auto max-content">
        <Input
          type="search"
          placeholder="Search collectibles"
          width="350px"
          iconLeft="saf-search-normal-1"
          onChange={(e) => {
            setSearchText(e.target.value);
          }}
        />
        <Button
          onClick={() => {
            setOpenModal(true);
            setCurrentData(null);
          }}
        >
          <Text size={Theme.Paragraph}>Add collectibles</Text>
        </Button>
      </Grid>
      <Box pad="0 0 10px 0">
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            {collectibles.length ? (
              <Table naked striped cellPad="12px 15px">
                <table>
                  <thead>
                    <tr>
                      <th>S/N</th>
                      <th>Name</th>
                      <th style={{ textAlign: 'right' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {collectibles.map((collectible, index) => (
                      <tr key={collectible.id}>
                        <td>{++index}</td>
                        <td>{collectible.name}</td>
                        <td style={{ textAlign: 'right' }}>
                          <Button
                            color="rgba(0, 0, 0, 0)"
                            fontColor={Theme.PrimaryRed}
                            iconLeft={<i className="saf-trash" style={{ fontSize: '14px' }} />}
                            onClick={() => {
                              setDeletePayableItemModal(true);
                              setCurrentData(collectible);
                            }}
                          >
                            {' '}
                            <Text size={Theme.Paragraph}>Delete item</Text>{' '}
                          </Button>
                          <Button
                            color="rgba(0, 0, 0, 0)"
                            fontColor={Theme.PrimaryColor}
                            iconLeft={<i className="saf-edit-2" style={{ fontSize: '14px' }} />}
                            onClick={() => {
                              setOpenModal(true);
                              setCurrentData(collectible);
                            }}
                          >
                            {' '}
                            <Text size={Theme.Paragraph}>Edit item</Text>{' '}
                          </Button>
                          <Button
                            color={Theme.PrimaryFontColor}
                            iconLeft={
                              <i className="saf-chart-square" style={{ fontSize: '14px' }} />
                            }
                            onClick={() => {
                              history(`/collectible-stats/${collectible.id}`);
                            }}
                          >
                            {' '}
                            <Text size={Theme.Paragraph}>View stats</Text>{' '}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Table>
            ) : (
              <CustomEmptyState image={EmptyState} title="There are currently no records." />
            )}
          </Fragment>
        )}
      </Box>
      <AddCollectibles
        open={openModal}
        close={() => setOpenModal(false)}
        createItem={(data) => {
          createCollectibles(data, () => {
            setOpenModal(false);
            dispatch(fetchPayableItemsStart());
          });
        }}
        startEdit={(data) => {
          editCollectibles(data, () => {
            setOpenModal(false);
            dispatch(fetchPayableItemsStart());
          });
        }}
        buttonLoading={buttonLoading}
        payableItemData={currentData}
      />
      <DeleteItemModal
        open={deletePayableItemModal}
        close={() => setDeletePayableItemModal(false)}
        isLoading={buttonLoading}
        item={currentData}
        deleteItem={() =>
          deleteCollectibles(currentData?.id, () => {
            setDeletePayableItemModal(false);
            dispatch(fetchPayableItemsStart());
          })
        }
      />
    </Box>
  );
};

export default Collectibles;
