import { Box, Button, DropDown, Grid, Loader, Table, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';

import { ColorBall } from 'components/ColorBall';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectSkillsActiveTab } from 'redux/users/selectors';
import AddRating from '../modal/addRating';
import DeleteSkillRatingModal from '../modal/deleteSkillRatingModal';
import EditRating from '../modal/editRating';
import { StepProps } from './interfaces';

type Props = {
  isLoading: boolean;
  buttonLoading: boolean;
  createRatingModal: boolean;
  handleCreateRatingModal(val: boolean): void;
  skillRatingConfigurations: SkillRatingConfigurationsProps[];
  createSkillRating(val: Record<string, any>): any;
  deleteRatingModal: boolean;
  handleDeleteRatingModal(val: boolean): void;
  deleteSkillRating(val: string): void;
  editRatingModal: boolean;
  handleEditRatingModal(val: boolean): void;
  editSkillRating(val: Record<string, any>): any;
};

type SkillRatingConfigurationsProps = {
  id: string;
  rating_name: string;
  skill_rating_definitions: Record<string, any>[];
};

const step1: StepProps[] = [
  {
    target: '.skill_first_step',
    content: 'Click on this button to add a new skill rating',
    disableBeacon: true,
  },
  {
    target: '.skill_second_step',
    content: 'Click on this action button to see options to edit or delete a skill rating',
    disableBeacon: true,
  },
];

const step2: StepProps[] = [
  {
    target: '.skill_first_step',
    content: 'Click on this button to add a new skill rating',
    disableBeacon: true,
  },
  {
    target: '.skill_third_step',
    content: 'You can also click on this button to add a new skill rating',
    disableBeacon: true,
  },
];

const Ratinggroup = ({
  isLoading,
  buttonLoading,
  createRatingModal,
  handleCreateRatingModal,
  skillRatingConfigurations,
  createSkillRating,
  deleteRatingModal,
  handleDeleteRatingModal,
  deleteSkillRating,
  editRatingModal,
  handleEditRatingModal,
  editSkillRating,
}: Props) => {
  const [skillRatingData, setSkillRatingData] = useState({} as Record<string, any>);

  const skillsActiveTab = useSelector(selectSkillsActiveTab);

  const handleDelete = (id: string) => {
    const obj = skillRatingConfigurations.filter((item) => {
      return item.id === id;
    })[0];

    setSkillRatingData(obj);
    handleDeleteRatingModal(true);
  };

  const handleEdit = (id) => {
    const obj = skillRatingConfigurations.filter((item) => {
      return item.id === id;
    })[0];

    setSkillRatingData(obj);
    handleEditRatingModal(true);
  };

  const handleMenu = (id) => {
    return [
      {
        onClick: () => handleEdit(id),
        label: 'Edit rating',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => handleDelete(id),
        label: 'Delete rating',
        iconLeft: 'saf-close-circle',
      },
    ];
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
          margin: '10px 0px',
        }}
      >
        <Button onClick={() => history(`/term-profile/${currentTerm?.term_id}?activeTab=1`)} plain>
          Assign to Classes
        </Button>
        <Button
          height={35}
          className="skill_first_step"
          onClick={() => handleCreateRatingModal(!createRatingModal)}
        >
          Add Rating
        </Button>
      </Box>
      {isLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Fragment>
          {skillRatingConfigurations.length ? (
            <Grid default="1fr 1fr 1fr 1fr" md="1fr 1fr 1fr" sm="1fr">
              {skillRatingConfigurations.map((elem) => (
                <Box
                  key={elem.id}
                  background="#fff"
                  width="100%"
                  style={{
                    height: 'fit-content',
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    // boxShadow: '0 3px 20px rgba(122, 133, 153, .16)',
                    borderRadius: '5px',
                  }}
                >
                  <Box
                    background="#F7F9FC"
                    pad="11px 20px"
                    display="flex"
                    style={{
                      alignItems: 'center',
                      borderRadius: '5px 5px 0 0',
                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                    }}
                  >
                    <Box width="90%">
                      <Text bold size="14px">
                        {elem.rating_name}
                      </Text>
                    </Box>
                    <Box width="10%">
                      <DropDown
                        label={
                          <Button
                            className="skill_second_step"
                            color={Theme.PrimaryFade}
                            fontColor={Theme.PrimaryGrey}
                            pad="0 10px"
                            icon={<i className="saf-more" />}
                          />
                        }
                        menuAlign="bottom right"
                        menuList={handleMenu(elem.id)}
                      />
                    </Box>
                  </Box>
                  <Table
                    striped
                    style={{ border: 'none', margin: 0, borderRadius: '0 0 5px 5px' }}
                    cellPad="15px"
                  >
                    <table>
                      <thead>
                        <tr>
                          <th>
                            <Text color={Theme.PrimaryGrey}>S/N</Text>
                          </th>
                          <th>
                            <Text color={Theme.PrimaryGrey}>Grade</Text>
                          </th>
                          <th>
                            <Text color={Theme.PrimaryGrey}>Remark</Text>
                          </th>
                          <th>
                            <Text color={Theme.PrimaryGrey}>Color</Text>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {elem.skill_rating_definitions.map((item) => (
                          <tr key={item.id}>
                            <td>{item.rating_order}</td>
                            <td>{item.rating}</td>
                            <td>{item.remark}</td>
                            <td>
                              <ColorBall color={item.color} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Table>
                </Box>
              ))}
            </Grid>
          ) : (
            <CustomEmptyState
              image={EmptyState}
              title="There are currently no records."
              action={
                <Box align="center">
                  <Button
                    className="skill_third_step"
                    width={200}
                    spaceRight
                    onClick={() => handleCreateRatingModal(!createRatingModal)}
                  >
                    Add Rating
                  </Button>
                </Box>
              }
            />
          )}
        </Fragment>
      )}

      {createRatingModal ? (
        <AddRating
          open={createRatingModal}
          close={() => handleCreateRatingModal(!createRatingModal)}
          buttonLoading={buttonLoading}
          createSkillRating={createSkillRating}
        />
      ) : null}
      {editRatingModal ? (
        <EditRating
          open={editRatingModal}
          close={() => handleEditRatingModal(!editRatingModal)}
          buttonLoading={buttonLoading}
          editSkillRating={editSkillRating}
          skillRatingData={skillRatingData}
        />
      ) : null}
      {deleteRatingModal ? (
        <DeleteSkillRatingModal
          open={deleteRatingModal}
          onClose={() => handleDeleteRatingModal(!deleteRatingModal)}
          buttonLoading={buttonLoading}
          deleteSkillRating={() => deleteSkillRating(skillRatingData.id)}
          skillRatingData={skillRatingData}
        />
      ) : null}
    </Box>
  );
};

export default Ratinggroup;
