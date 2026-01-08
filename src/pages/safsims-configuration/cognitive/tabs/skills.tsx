import { Box, Button, DropDown, Grid, Input, Loader, Table, Text } from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { lighten } from 'polished';
import { Fragment, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectSkillsActiveTab } from 'redux/users/selectors';
import styled from 'styled-components';
import DeleteSkillGroupModal from '../modal/deleteSkillGroupModal';
import SkillSelectionModal from '../modal/skillSelectionModal';
import { StepProps } from './interfaces';

const Fancy = styled.div`
  padding: 20px 10px;
  border: 2px dashed #dce6f7;
  border-radius: ${Theme.PrimaryRadius};
  background-color: ${lighten(0.065, '#DCE6F7')};
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
`;

const step1: StepProps[] = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new skill group',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this button to add a skill under a skill group',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'Click on this button to see the option to delete a skill group',
    disableBeacon: true,
  },
  {
    target: '.fourth_step',
    content: 'Click on this action button to see options to edit or delete a skill',
    disableBeacon: true,
  },
];

const step2: StepProps[] = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new grade format',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new grade format',
    disableBeacon: true,
  },
];

type SkillConfigurationsProps = {
  id: string;
  group_name: string;
  skills: Record<string, any>[];
};

type Props = {
  isLoading: boolean;
  buttonLoading: boolean;
  addSkillGroup: boolean;
  addSkill: boolean;
  setAddSkillgroup(val: boolean): void;
  setAddSkill(val: boolean): void;
  createSkillGroup(val: Record<any, any>): any;
  skillConfigurations: SkillConfigurationsProps[];
  createSkill(val: Record<string, string>): any;
  addingSkillLoading: boolean;
  editSkillGroup: boolean;
  setEditSkill(val: boolean): void;
  updateSkillGroup(val1: { group_name: string }, val2: string): any;
  editSkill: boolean;
  setEditGroupSkill(val: boolean): void;
  updateSkill(val1: any, val2: any): any;
  deleteSkill(val1: string, val2: string): void;
  deleteSkillGroupModal: boolean;
  handleDeleteModal(val: boolean): void;
  deleteSkillGroup(val: string): void;
  deletingLoading: boolean;
  fetchCognitiveSkills(): Record<any, any>[];
};

const Skillgroup = ({
  isLoading,
  buttonLoading,
  addSkillGroup,
  addSkill,
  setAddSkillgroup,
  setAddSkill,
  createSkillGroup,
  skillConfigurations,
  createSkill,
  addingSkillLoading,
  editSkillGroup,
  setEditSkill,
  updateSkillGroup,
  editSkill,
  setEditGroupSkill,
  updateSkill,
  deleteSkill,
  deleteSkillGroupModal,
  handleDeleteModal,
  deleteSkillGroup,
  deletingLoading,
  fetchCognitiveSkills,
}: Props) => {
  const [addSkillGroupText, setAddSkillGroupText] = useState<string>('');
  const [addSkillText, setAddSkillText] = useState<string>('');
  const [currentSkillGroupId, setCurrentSkillGroupId] = useState<string>('');
  const [currentSkillId, setCurrentSkillId] = useState<string>('');
  const [skillGroupData, setSkillGroupData] = useState({} as Record<string, any>);
  const [modal, setModal] = useState<boolean>(false);

  const skillsActiveTab = useSelector(selectSkillsActiveTab);

  const handleMenu = (id: string) => {
    return [
      {
        onClick: () => handleDelete(id),
        label: 'Delete skill group',
        iconLeft: 'saf-trash',
      },
    ];
  };

  const handleSkillAdd = (id: string) => {
    setAddSkill(true);
    setEditSkill(false);
    setAddSkillgroup(false);
    setAddSkillText('');
    setCurrentSkillGroupId(id);
  };

  const handleDelete = (id: string) => {
    const obj = skillConfigurations.filter((item) => {
      return item.id === id;
    })[0];

    setSkillGroupData(obj);
    handleDeleteModal(true);
  };

  const handleSkillMenu = (skill_name, id, skillId) => {
    return [
      {
        onClick: () => {
          setEditSkill(true);
          setAddSkill(false);
          setAddSkillgroup(false);
          setEditGroupSkill(false);
          setAddSkillText(skill_name);
          setCurrentSkillGroupId(id);
          setCurrentSkillId(skillId);
        },
        label: 'Edit',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => deleteSkill(id, skillId),
        label: 'Delete',
        iconLeft: 'saf-close-circle',
      },
    ];
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleCreateSkillGroup = () => {
    createSkillGroup({
      group_name: addSkillGroupText,
      callback: () => CheckIfFromOnboarding('SKILL'),
    });
  };
  const handleUpdateSkillGroup = (id: string) => {
    updateSkillGroup({ group_name: addSkillGroupText }, id);
  };

  const handleCreateSkill = (id) => {
    createSkill({ skill_group_id: id, skill_name: addSkillText });
  };
  const handleUpdateSkill = (id, skillId: string) => {
    updateSkill({ skill_group_id: id, skill_name: addSkillText }, skillId);
  };

  const handleAddSkillGroup = () => {
    setAddSkillGroupText('');
    setAddSkillgroup(!addSkillGroup);
    setEditGroupSkill(false);
    setAddSkill(false);
    setEditSkill(false);
  };

  const onEnter = (e) => {
    e.stopPropagation();

    if (e.key === 'Enter') {
      handleCreateSkillGroup();
    }
  };
  const onEnterUpdateSkillGroup = (e, id) => {
    e.stopPropagation();

    if (e.key === 'Enter') {
      handleUpdateSkillGroup(id);
    }
  };

  const onEnterCreateSkill = (e, id) => {
    e.stopPropagation();

    if (e.key === 'Enter') {
      handleCreateSkill(id);
    }
  };

  const onEnterUpdateSkill = (e, id, skillId) => {
    e.stopPropagation();

    if (e.key === 'Enter') {
      handleUpdateSkill(id, skillId);
    }
  };

  const handleEditSkillGroup = (id: string, name: string) => {
    setCurrentSkillGroupId(id);
    setAddSkillGroupText(name);
    setEditGroupSkill(true);
    setAddSkill(false);
    setAddSkillgroup(false);
    setEditSkill(false);
  };

  const { currentTerm, loading } = useCurrentTermGet();

  const history = useNavigate();

  return (
    <Box>
      {isLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <Box
            align="right"
            style={{
              gap: '10px',
              margin: '10px 0px',
            }}
          >
            <Button
              onClick={() => history(`/term-profile/${currentTerm?.term_id}?activeTab=3`)}
              plain
            >
              Assign to Classes
            </Button>
          </Box>
          <Grid default="1fr 1fr 1fr 1fr" md="1fr 1fr 1fr" sm="1fr">
            {skillConfigurations.map((elem) => (
              <Box
                index={elem.id}
                background="#fff"
                width="100%"
                style={{
                  height: 'fit-content',
                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                  // boxShadow: '0 3px 20px rgba(122, 133, 153, .16)',
                  borderRadius: '5px',
                  // marginBottom: '20px',
                }}
              >
                <Box
                  background="#F7F9FC"
                  pad="11px 20px"
                  style={{
                    alignItems: 'center',
                    borderRadius: '5px 5px 0 0',
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Grid default="auto max-content" sm="auto max-content" alignItems="center">
                    <Box width={editSkillGroup && currentSkillGroupId === elem.id ? '100%' : '90%'}>
                      {editSkillGroup && currentSkillGroupId === elem.id ? (
                        <Box>
                          <Input
                            placeholder="e.g Physical skills"
                            height="35px"
                            spaceRight
                            onChange={(e) => setAddSkillGroupText(e.target.value)}
                            onKeyPress={(e) => onEnterUpdateSkillGroup(e, elem.id)}
                            value={addSkillGroupText}
                            width="250px"
                          />
                          <Button
                            height={35}
                            spaceRight
                            disabled={!addSkillGroupText}
                            onClick={() => handleUpdateSkillGroup(elem.id)}
                            progress={buttonLoading}
                          >
                            <Text size="11px">Update</Text>
                          </Button>
                          <Button
                            color="rgba(0,0,0,0)"
                            fontColor={Theme.PrimaryGrey}
                            style={{ padding: 0 }}
                            onClick={() => setEditGroupSkill(false)}
                            icon={
                              <Text size="25px">
                                <i className="saf-close-circle" />
                              </Text>
                            }
                          />
                        </Box>
                      ) : (
                        <Fragment>
                          <Text bold size="14px">
                            {elem.group_name}
                          </Text>
                          <Text
                            onClick={() => handleEditSkillGroup(elem.id, elem.group_name)}
                            style={{ cursor: 'pointer', marginLeft: '5px' }}
                            color={Theme.PrimaryColor}
                            size={Theme.Paragraph}
                          >
                            <i className="saf-edit-2" />
                          </Text>
                        </Fragment>
                      )}
                    </Box>
                    {editSkillGroup && currentSkillGroupId === elem.id ? null : (
                      <Box>
                        <Button
                          className="second_step"
                          onClick={() => handleSkillAdd(elem.id)}
                          height={30}
                          style={{ marginTop: '3px' }}
                          spaceRight
                        >
                          Add Skill
                        </Button>
                        <DropDown
                          label={
                            <Button
                              color={Theme.PrimaryFade}
                              fontColor={Theme.PrimaryGrey}
                              pad="0 10px"
                              icon={<i className="saf-menu-1" />}
                            />
                          }
                          menuAlign="bottom right"
                          className="third_step"
                          menuList={handleMenu(elem.id)}
                        />
                      </Box>
                    )}
                  </Grid>
                </Box>
                {addSkill && currentSkillGroupId === elem.id ? (
                  <Box pad="15px" align="left" style={{ borderBottom: '1px solid #F5F7FA' }}>
                    <Grid default="auto max-content max-content">
                      <Input
                        placeholder="name of skill e.g leadership"
                        spaceRight
                        height="32px"
                        width="100%"
                        onChange={(e) => setAddSkillText(e.target.value)}
                        onKeyPress={(e) => onEnterCreateSkill(e, elem.id)}
                      />
                      <Button
                        color={Theme.PrimaryGreen}
                        fontColor="#fff"
                        height={32}
                        width={32}
                        style={{ justifyContent: 'center', verticalAlign: 'baseline' }}
                        icon={
                          <Text size="10px">
                            <i className="saf-add" />
                          </Text>
                        }
                        spaceRight
                        disabled={!addSkillText}
                        onClick={() => {
                          handleCreateSkill(elem.id);
                        }}
                        progress={addingSkillLoading}
                      />
                      <Button
                        color={Theme.PrimaryRed}
                        fontColor="#fff"
                        height={32}
                        width={32}
                        style={{ justifyContent: 'center', verticalAlign: 'baseline' }}
                        onClick={() => setAddSkill(!addSkill)}
                        icon={
                          <Text size="10px">
                            <i className="saf-close-circle" />
                          </Text>
                        }
                      />
                    </Grid>
                  </Box>
                ) : null}
                {elem.skills.length ? (
                  <Table
                    striped
                    style={{ border: 'none', margin: 0, borderRadius: '0 0 5px 5px' }}
                    cellPad="8px 15px"
                  >
                    <table>
                      <thead>
                        <tr>
                          <th>
                            <Text color={Theme.PrimaryGrey}>S/N</Text>
                          </th>
                          <th colSpan={2}>
                            <Text color={Theme.PrimaryGrey}>Skill</Text>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {elem.skills.map((skill, index) => (
                          <tr key={skill.id}>
                            {editSkill &&
                            currentSkillGroupId === elem.id &&
                            currentSkillId === skill.id ? (
                              <Fragment>
                                <td colSpan={1}>{++index}</td>
                                <td colSpan={2}>
                                  <Box pad="0">
                                    <Grid default="auto max-content max-content" gap="15px">
                                      <Input
                                        placeholder="name of skill e.g leadership"
                                        spaceRight
                                        height="32px"
                                        width="100%"
                                        onChange={(e) => setAddSkillText(e.target.value)}
                                        onKeyPress={(e) => onEnterUpdateSkill(e, elem.id, skill.id)}
                                        value={addSkillText}
                                      />
                                      <Button
                                        color={Theme.PrimaryGreen}
                                        fontColor="#fff"
                                        height={32}
                                        width={32}
                                        style={{
                                          justifyContent: 'center',
                                          verticalAlign: 'baseline',
                                        }}
                                        icon={
                                          <Text size="10px">
                                            <i className="saf-add" />
                                          </Text>
                                        }
                                        spaceRight="5px"
                                        disabled={!addSkillText}
                                        onClick={() => {
                                          handleUpdateSkill(elem.id, skill.id);
                                        }}
                                        progress={addingSkillLoading}
                                      />
                                      <Button
                                        color={Theme.PrimaryRed}
                                        fontColor="#fff"
                                        height={32}
                                        width={32}
                                        style={{
                                          justifyContent: 'center',
                                          verticalAlign: 'baseline',
                                        }}
                                        onClick={() => setEditSkill(!editSkill)}
                                        icon={
                                          <Text size="10px">
                                            <i className="saf-close-circle" />
                                          </Text>
                                        }
                                      />
                                    </Grid>
                                  </Box>
                                </td>
                              </Fragment>
                            ) : (
                              <Fragment>
                                <td>{++index}</td>
                                <td>{skill.skill_name}</td>
                                <td>
                                  <Box align="left" width="10%">
                                    <DropDown
                                      label={
                                        <Button
                                          color={Theme.PrimaryFade}
                                          className="fourth_step"
                                          fontColor={Theme.PrimaryGrey}
                                          pad="0 10px"
                                          icon={<i className="saf-more" />}
                                        />
                                      }
                                      menuAlign="bottom right"
                                      menuList={handleSkillMenu(
                                        skill.skill_name,
                                        elem.id,
                                        skill.id,
                                      )}
                                    />
                                  </Box>
                                </td>
                              </Fragment>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Table>
                ) : null}
              </Box>
            ))}

            <Box>
              <Fancy>
                {addSkillGroup ? (
                  <Fragment>
                    <Input
                      placeholder="e.g Physical skills"
                      height="35px"
                      width="200px"
                      spaceRight
                      onChange={(e) => setAddSkillGroupText(e.target.value)}
                      onKeyPress={onEnter}
                    />
                    <Button
                      color={Theme.PrimaryGreen}
                      fontColor="#fff"
                      height={32}
                      width={32}
                      spaceRight
                      style={{ justifyContent: 'center', verticalAlign: 'baseline' }}
                      disabled={!addSkillGroupText}
                      onClick={handleCreateSkillGroup}
                      icon={
                        <Text size="10px">
                          <i className="saf-add" />
                        </Text>
                      }
                    />
                    <Button
                      color={Theme.PrimaryRed}
                      fontColor="#fff"
                      height={32}
                      width={32}
                      style={{ justifyContent: 'center', verticalAlign: 'baseline' }}
                      onClick={handleAddSkillGroup}
                      icon={
                        <Text size="10px">
                          <i className="saf-close-circle" />
                        </Text>
                      }
                    />
                  </Fragment>
                ) : (
                  <Fragment>
                    <Button
                      className="first_step"
                      height={35}
                      color={Theme.PrimaryFontColor}
                      fontColor="#fff"
                      onClick={() => handleAddSkillGroup()}
                      spaceRight
                    >
                      {' '}
                      <Text size="10px">Add skill group</Text>{' '}
                    </Button>
                    <Button
                      className="first_step"
                      height={35}
                      color={Theme.PrimaryColor}
                      onClick={() => setModal(true)}
                      spaceLeft
                    >
                      {' '}
                      <Text size="10px">Use skill group Template</Text>{' '}
                    </Button>
                  </Fragment>
                )}
              </Fancy>
            </Box>
          </Grid>
        </>
      )}

      {deleteSkillGroupModal ? (
        <DeleteSkillGroupModal
          open={deleteSkillGroupModal}
          buttonLoading={deletingLoading}
          deleteSkillGroup={() => deleteSkillGroup(skillGroupData.id)}
          onClose={() => handleDeleteModal(!deleteSkillGroupModal)}
          skillGroupData={skillGroupData}
        />
      ) : null}
      <SkillSelectionModal
        open={modal}
        close={() => setModal(false)}
        fetchCognitiveSkills={fetchCognitiveSkills}
      />
    </Box>
  );
};

export default Skillgroup;
