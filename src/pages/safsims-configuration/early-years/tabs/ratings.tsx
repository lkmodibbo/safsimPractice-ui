import { Box, Button, DropDown, Loader, Table, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  addRatingStart,
  deleteRatingStart,
  deleteSingleRatingStart,
  editRatingStart,
  editSingleRatingStart,
  fetchRatingStart,
  handleAddRatingModalAction,
  handleDeleteRatingModalAction,
  handleEditRatingModalAction,
} from 'redux/early-years/actions';
import {
  selectAllRatings,
  selectButtonLoader,
  selectDataLoader,
  selectDeleteLoader,
  selectDeleteRatingModal,
  selectEdit,
  selectEditButton,
  selectRatingModal,
} from 'redux/early-years/selector';
import { selectEarlyYearsActiveTab } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import { IRatingData } from '../interfaces';
import AddRating from '../modal/addRating';
import DeleteRatingModal from '../modal/deleteRatingModal';
import EditDeleteModal from '../modal/editDeleteModal';
import ViewRatingsModal from '../modal/viewRatingModal';

const columns = [
  {
    title: 'Evaluation Type',
    dataIndex: 'rating_name',
    key: 'rating_name',
  },
  {
    title: 'Rating Scale',
    dataIndex: 'rating_scale',
    key: 'rating_scale',
  },
  {
    title: 'Actions',
    dataIndex: 'actions',
    key: 'actions',
  },
];

const step1 = [
  {
    target: '.ey_first_step',
    content: 'Click on this button to add a new early years rating',
    disableBeacon: true,
  },
  {
    target: '.ey_second_step',
    content:
      'Click on this action button to see options to edit, view or delete an early years rating',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.ey_first_step',
    content: 'Click on this button to add a new early years rating',
    disableBeacon: true,
  },
  {
    target: '.ey_third_step',
    content: 'You can also click on this button to add a new early years rating',
    disableBeacon: true,
  },
];

type RatingProps = {
  dataLoader: boolean;
  buttonLoader: boolean;
  addRating: (data: any) => void;
  ratingModal: boolean;
  handleAddModal: (val: boolean) => void;
  allRatings: IRatingData[];
  fetchAllRatings: () => void;
  handleEditModal: (val: boolean) => void;
  handleDeleteModal: (val: boolean) => void;
  edit: boolean;
  deleteRatingModal: boolean;
  editRatingName: (id: string, val: { rating_name: string }) => void;
  deleteRating: (id: string, forceDelete: boolean) => void;
  editRateRemark: (id: string, val: any) => void;
  deleteLoader: boolean;
  editButton: boolean;
  deleteSingleRating: (data: { id: string; callback: (id: string) => void }) => void;
  earlyYearsActiveTab: number;
};

const Rating = ({
  dataLoader,
  buttonLoader,
  addRating,
  ratingModal,
  handleAddModal,
  allRatings,
  fetchAllRatings,
  handleEditModal,
  handleDeleteModal,
  edit,
  deleteRatingModal,
  editRatingName,
  deleteRating,
  editRateRemark,
  deleteLoader,
  editButton,
  deleteSingleRating,
  earlyYearsActiveTab,
}: RatingProps) => {
  const [ratingData, setRatingData] = useState<any>({});
  const [openModal, setModal] = useState(false);

  const AddRatingProps = {
    buttonLoader,
    addRating,
    ratingModal,
  };

  const EditDeleteProps = {
    buttonLoader,
    ratingData,
    edit,
    editRatingName,
    handleEditModal,
    editRateRemark,
    deleteLoader,
    editButton,
    deleteSingleRating,
  };

  useEffect(() => {
    fetchAllRatings();
  }, [fetchAllRatings]);

  const handleMenu = (id) => {
    return [
      {
        label: 'Edit Rating',
        iconLeft: 'saf-edit-2',
        onClick: () => {
          handleEdit(id);
        },
      },
      {
        label: 'View Details',
        iconLeft: 'saf-eye',
        onClick: () => {
          handleViewRating(id);
        },
      },
      {
        label: 'Delete Rating',
        iconLeft: 'saf-close-circle',
        onClick: () => {
          handleDelete(id);
        },
      },
    ];
  };

  const Ratings = allRatings?.map((elem) => {
    const { trait_rating, trait_rating_definitions } = elem;
    return {
      ratingId: trait_rating?.id,
      rating_name: trait_rating?.rating_name,
      rating_scale: trait_rating_definitions?.length,
    };
  });

  const handleDelete = (id) => {
    const data = allRatings.filter((elem) => {
      const { trait_rating } = elem;
      return trait_rating.id === id;
    })[0];
    setRatingData(data);
    handleDeleteModal(true);
  };

  const handleEdit = (id) => {
    const data = allRatings.filter((elem) => {
      const { trait_rating } = elem;
      return trait_rating?.id === id;
    })[0];
    setRatingData(data);
    handleEditModal(true);
  };

  const handleViewRating = (id) => {
    const data = allRatings.filter((elem) => {
      const { trait_rating } = elem;
      return trait_rating?.id === id;
    })[0];
    setRatingData(data);
    setModal(true);
  };

  const { currentTerm, loading } = useCurrentTermGet();

  const history = useNavigate();

  return (
    <Box>
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'right',
          gap: '10px',
        }}
      >
        <Button onClick={() => history(`/term-profile/${currentTerm?.term_id}?activeTab=2`)} plain>
          Assign to Classes
        </Button>
        <Button className="ey_first_step" onClick={() => handleAddModal(!ratingModal)}>
          Add Rating
        </Button>
      </Box>

      <Box margin="30px 0">
        {dataLoader ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            {!Ratings?.length ? (
              <CustomEmptyState
                image={EmptyState}
                title="There are currently no records."
                action={
                  <Box align="center">
                    <Button className="ey_third_step" onClick={() => handleAddModal(!ratingModal)}>
                      Add Rating
                    </Button>
                  </Box>
                }
              />
            ) : (
              <Table striped cellPad="12px 15px">
                <table>
                  <thead>
                    <tr>
                      {columns &&
                        columns?.map((elem, index) => {
                          return <th key={elem?.key ? elem?.key : index}>{elem?.title}</th>;
                        })}
                    </tr>
                  </thead>
                  <tbody>
                    {Ratings &&
                      Ratings?.map((elem, index) => {
                        return (
                          <tr key={index}>
                            <td key="rating_name" data-label="rating_name">
                              <Text>{elem?.rating_name}</Text>
                            </td>
                            <td key="rating_scale" data-label="rating_scale">
                              <Text>{elem?.rating_scale}</Text>
                            </td>

                            <td key="" data-label="">
                              <DropDown
                                label={
                                  <Button
                                    className="ey_second_step"
                                    color={Theme.PrimaryFade}
                                    fontColor={Theme.PrimaryGrey}
                                    pad="0 10px"
                                    icon={<i className="saf-more" />}
                                  />
                                }
                                menuAlign="bottom right"
                                menuList={handleMenu(elem?.ratingId)}
                                // style={{ zIndex: 1000 }}
                              />
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </Table>
            )}
          </>
        )}
      </Box>

      <AddRating open={ratingModal} onClose={() => handleAddModal(false)} {...AddRatingProps} />

      <DeleteRatingModal
        open={deleteRatingModal}
        close={() => handleDeleteModal(false)}
        deleteRating={deleteRating}
        data={ratingData}
        loading={buttonLoader}
      />

      <EditDeleteModal open={edit} onClose={() => handleEditModal(false)} {...EditDeleteProps} />

      <ViewRatingsModal open={openModal} onClose={() => setModal(false)} ratingData={ratingData} />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  dataLoader: selectDataLoader,
  buttonLoader: selectButtonLoader,
  ratingModal: selectRatingModal,
  allRatings: selectAllRatings,
  deleteRatingModal: selectDeleteRatingModal,
  edit: selectEdit,
  editButton: selectEditButton,
  deleteLoader: selectDeleteLoader,
  earlyYearsActiveTab: selectEarlyYearsActiveTab,
});

const mapDispatchToProps = (dispatch) => ({
  addRating: (data) => dispatch(addRatingStart(data)),
  handleAddModal: (ratingModal) => dispatch(handleAddRatingModalAction(ratingModal)),
  fetchAllRatings: () => dispatch(fetchRatingStart()),
  handleEditModal: (edit) => dispatch(handleEditRatingModalAction(edit)),
  handleDeleteModal: (deleteRatingModal) =>
    dispatch(handleDeleteRatingModalAction(deleteRatingModal)),
  editRatingName: (id, data) => dispatch(editRatingStart(id, data)),
  deleteRating: (id, forceDelete) => dispatch(deleteRatingStart(id, forceDelete)),
  editRateRemark: (id, data) => dispatch(editSingleRatingStart(id, data)),
  deleteSingleRating: (id) => dispatch(deleteSingleRatingStart(id)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Rating);
