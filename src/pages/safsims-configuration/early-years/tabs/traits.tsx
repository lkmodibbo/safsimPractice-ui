import { Box, Button, Grid, Input, Loader, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { darken, lighten } from 'polished';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  addTraitGroupStart,
  fetchAllTraitGroupStart,
  handleAddTraitModalAction,
} from 'redux/early-years/actions';
import {
  selectAddModal,
  selectButtonLoader,
  selectDataLoader,
  selectGroupOfTraits,
  selectSaved,
} from 'redux/early-years/selector';
import { selectEarlyYearsActiveTab } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import useDeleteTraitGroup from '../hooks/useDeleteTraitGroups';
import { ITraitGroup } from '../interfaces';
import AddTraitModal from '../modal/addTraitModal';

const TraitBox = styled(Box)`
  background: ${Theme.PrimaryWhite};
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  overflow: hidden;

  &:hover {
    background-color: #fafafa;
    border: 1px solid ${Theme.PrimaryGrey};
    box-shadow: 0 5px 5px rgba(0, 0, 0, 0.1);
    transition: border-color 0.6s linear;
  }
`;

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new early years assessment',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this action button to edit early years assessment',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new early years assessment',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new early years assessment',
    disableBeacon: true,
  },
];

type TraitsProps = {
  dataLoader: boolean;
  buttonLoader: boolean;
  addModal: boolean;
  groupOfTraits: ITraitGroup[];
  fetchAllTraits: () => void;
  addTraitGroup: (data: any) => void;
  saved: boolean;
  handleTraitModal: (val: boolean) => void;
  earlyYearsActiveTab: number;
};

const Traits = ({
  dataLoader,
  buttonLoader,
  addModal,
  groupOfTraits,
  fetchAllTraits,
  addTraitGroup,
  saved,
  handleTraitModal,
  earlyYearsActiveTab,
}: TraitsProps) => {
  useEffect(() => {
    fetchAllTraits();
  }, [fetchAllTraits]);

  const addTraitProps = {
    buttonLoader,
    addModal,
    fetchAllTraits,
    addTraitGroup,
    saved,
  };

  const [traitEdit, setTraitEdit] = useState<any>({});
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [openDeleteModal, setDeleteModal] = useState<boolean>(false);

  const { deleteBtnLoader, deleteTraitsGroup } = useDeleteTraitGroup(() => setDeleteModal(false));

  const handleEditTrait = (item) => {
    const obj = {
      id: item?.trait_group?.id,
      groupName: item?.trait_group?.group_name,
      groupTraits: item?.traits_and_definitions?.map((data, index) => ({
        pid: data?.trait?.id,
        id: data?.trait?.id,
        sortOrder: index,
        traitName: data?.trait?.trait_name,
        subTraits: data?.trait_definitions?.map((item) => ({
          definition: item?.definition,
          id: item?.id,
          td_order: item?.td_order,
          pid: item?.id,
        })),
      })),
    };
    setTraitEdit(obj);
    setIsEdit(true);
    handleTraitModal(true);
  };

  const closeModal = () => {
    setTraitEdit({});
    setIsEdit(false);
    handleTraitModal(false);
  };

  const handleDeleteModal = (item) => {
    setTraitEdit(item);
    setDeleteModal(true);
  };

  const handleMenu = (item) => {
    return [
      {
        onClick: () => handleEditTrait(item),
        label: 'Edit EY Assessment',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => handleDeleteModal(item),
        label: 'Delete EY Assessment',
        iconLeft: 'saf-trash',
      },
    ];
  };

  const { currentTerm, loading } = useCurrentTermGet();

  const history = useNavigate();

  return (
    <Box bgColor={Theme.PrimaryFade}>
      <Grid default="minmax(auto, 400px) auto max-content max-content">
        <Input placeholder="Search assessments" />
        <Box />
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'right',
            gap: '10px',
          }}
        >
          <Button
            onClick={() => history(`/term-profile/${currentTerm?.term_id}?activeTab=2`)}
            plain
          >
            Assign to Classes
          </Button>
          <Button className="first_step" onClick={() => handleTraitModal(!addModal)}>
            Add EY Assessment
          </Button>
        </Box>
      </Grid>
      <Box>
        {dataLoader ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            {!groupOfTraits.length ? (
              <CustomEmptyState
                image={EmptyState}
                title="There are currently no records."
                info="You have not added any early years trait group"
                action={
                  <Box align="center">
                    <Button className="third_step" onClick={() => handleTraitModal(!addModal)}>
                      Add EY Assessment
                    </Button>
                  </Box>
                }
              />
            ) : (
              <Grid default="1fr" gap="30px" style={{ padding: '30px 0' }}>
                {groupOfTraits &&
                  groupOfTraits.map((item, index) => {
                    const { trait_group, traits_and_definitions } = item;
                    const itemName = trait_group?.group_name;
                    const itemNameCapitalize =
                      itemName?.charAt(0).toUpperCase() + itemName?.slice(1).toLowerCase();

                    return (
                      <Box key={index}>
                        <TraitBox>
                          <Box pad="10px 20px">
                            <Grid default="auto max-content max-content" alignItems="center">
                              <Box>
                                <Text size={Theme.H6} style={{ fontWeight: '600' }}>
                                  {' '}
                                  {itemNameCapitalize}{' '}
                                </Text>
                              </Box>
                              <Box>
                                <Button
                                  pale
                                  color="rgba(0, 0, 0, 0)"
                                  fontColor="#0066F5"
                                  iconLeft={<i className="saf-edit-2" />}
                                  onClick={() => handleEditTrait(item)}
                                >
                                  {' '}
                                  Edit{' '}
                                </Button>
                              </Box>
                              <Box>
                                <Button
                                  pale
                                  color="rgba(0, 0, 0, 0)"
                                  fontColor={Theme.PrimaryRed}
                                  iconLeft={<i className="saf-trash" />}
                                  onClick={() => handleDeleteModal(item)}
                                >
                                  {' '}
                                  Delete{' '}
                                </Button>
                              </Box>
                            </Grid>
                          </Box>
                          <Box
                            pad="10px 20px"
                            background="#FAFAFA"
                            style={{
                              borderRadius: `0 0 ${Theme.PrimaryRadius} ${Theme.PrimaryRadius}`,
                            }}
                            // style={{ borderTop: `1px solid #ECECEC` }}
                          >
                            {traits_and_definitions?.map((elem, index) => {
                              return (
                                <Box
                                  pad="10px 0"
                                  key={index}
                                  style={{ borderBottom: `1px dotted ${Theme.PrimaryBorderColor}` }}
                                >
                                  <Text block size={Theme.Paragraph}>
                                    {elem.trait?.trait_name}
                                  </Text>
                                  {elem?.trait_definitions?.map((data, index) => {
                                    return (
                                      <Box
                                        display="inline-flex"
                                        pad="10px 0 0"
                                        key={index}
                                        style={{
                                          whiteSpace: 'nowrap',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                        }}
                                      >
                                        <p
                                          style={{
                                            maxWidth: '150px',
                                            background: `${lighten(0.26, Theme.PrimaryGrey)}`,
                                            color: `${darken(0.26, Theme.PrimaryGrey)}`,
                                            borderRadius: '3px',
                                            marginRight: '10px',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            padding: '5px',
                                            fontSize: '11px',
                                          }}
                                        >
                                          {data?.definition}
                                        </p>
                                      </Box>
                                    );
                                  })}
                                </Box>
                              );
                            })}
                          </Box>
                        </TraitBox>
                      </Box>
                    );
                  })}
              </Grid>
            )}
          </>
        )}
      </Box>
      <AddTraitModal
        open={addModal}
        onClose={closeModal}
        isEdit={isEdit}
        traitEdit={traitEdit}
        {...addTraitProps}
      />
      <DeleteModal
        onClose={() => setDeleteModal(false)}
        isOpen={openDeleteModal}
        title={'Delete EY Assessment'}
        description={`This action is irreversible! Are you sure you want to delete "${traitEdit?.trait_group?.group_name}" from the system?`}
        isLoading={deleteBtnLoader}
        onDelete={() => deleteTraitsGroup(traitEdit?.trait_group?.id)}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  dataLoader: selectDataLoader,
  buttonLoader: selectButtonLoader,
  addModal: selectAddModal,
  groupOfTraits: selectGroupOfTraits,
  saved: selectSaved,
  earlyYearsActiveTab: selectEarlyYearsActiveTab,
});

const mapDispatchToProps = (dispatch) => ({
  fetchAllTraits: () => dispatch(fetchAllTraitGroupStart()),
  addTraitGroup: (data) => dispatch(addTraitGroupStart(data)),
  handleTraitModal: (addModal) => dispatch(handleAddTraitModalAction(addModal)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Traits);
