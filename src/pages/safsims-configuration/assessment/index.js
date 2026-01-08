import {
  Box,
  Button,
  DropDown,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import InforBubble from 'components/alert/InforBubble';
import { Progress } from 'components/segmentedProgressbar';
import { Theme } from 'config/theme';
import { darken } from 'polished';
import { Fragment, useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createStructuredSelector } from 'reselect';
import { stringToHslColor } from 'utils/utils';
import { Wrapper } from '../../../components/filterWrapper/wrapper';
import CreateAssessment from './modals/createAssessment';
import EditAssessment from './modals/editAssessment';

import {
  SelecListOfAssessments,
  SelectButtonLoading,
  SelectCreateModal,
  selectIsLoading,
  selectTotal,
} from 'redux/assessment/selectors';

import {
  createAssessmentStart,
  fetchAssessmentsStart,
  handleCreateModalAction,
} from 'redux/assessment/actions';

import { fetchClassInfoStart } from 'redux/configuration/actions';

import {
  selectAllTerms,
  selectListOfClassLevel,
  selectListOfSessions,
} from 'redux/invoice/selectors';

import {
  fetchAllTermsStart,
  fetchInvoicesClassLevelStart,
  fetchInvoicesSessionsStart,
  fetchInvoicesTermsStart,
} from 'redux/invoice/actions';

import DeleteModal from 'components/DeleteModal/DeleteModal';
import JoyrideComponent from 'components/onboarding/joyride';
import {
  selectClassArmList,
  selectCurrentSession,
  selectCurrentTerm,
} from 'redux/configuration/selector';
import styled from 'styled-components';
import useDeleteAssessment from './hook/useDeleteAssessment';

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

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new assessment',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this action button to see option to delete assessment',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new assessment',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new assessment',
    disableBeacon: true,
  },
];

const Assessments = ({
  handleCreateModal,
  buttonLoading,
  createModal,
  isLoading,
  total,
  listOfAssessments,
  fetchAssessmentsStart,
  createAssessment,
  allTerms,
  classArmList,
  listOfSessions,
  listOfClassLevel,
  fetchInvoicesClassLevel,
  fetchAllTerms,
  fetchInvoicesSessions,
  fetchInvoicesTerms,
  fetchClassInfo,
  currentSession,
  currentTerm,
}) => {
  const [session_id, setSession_id] = useState(currentSession);
  const [term_id, setTerm_id] = useState(currentTerm);
  const [armId, setArmId] = useState('');
  const [classLevelId, setClassLevelId] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [assessment, setAssessment] = useState({});

  useEffect(() => {
    fetchAssessmentsStart();
    fetchInvoicesClassLevel();
    fetchInvoicesSessions();
    fetchAllTerms();
    fetchInvoicesTerms(currentSession);
    fetchClassInfo(currentTerm, currentSession);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const history = useNavigate();

  const searchCallback = (data) => {
    const payload = { ...data };
    payload.termId = term_id;

    fetchAssessmentsStart(payload);
  };

  const filterCallback = (data) => {
    const payload = { ...data };

    if (!payload.termId) {
      payload.termId = term_id;
      payload.sessionId = session_id;
    } else {
      const newTerm_Id = payload.termId.split(' ');
      payload.termId = newTerm_Id[1];
      payload.sessionId = newTerm_Id[0];
    }

    fetchClassInfo(payload.termId, payload.sessionId);
    fetchAssessmentsStart(payload);
  };

  const aimCallback = (data) => {
    const payload = { ...data };

    if (!payload.termId) {
      payload.termId = term_id;
    } else {
      const newTerm_Id = payload.termId.split(' ');
      payload.termId = newTerm_Id[1];
    }

    fetchAssessmentsStart(payload);
  };

  const removeCallback = (data) => {
    const payload = { ...data };

    if (!payload.termId) {
      payload.termId = currentTerm;
    } else {
      const newTerm_Id = payload.termId.split(' ');
      payload.termId = newTerm_Id[1];
      payload.sessionId = newTerm_Id[0];
    }

    setSession_id(payload.sessionId);
    setTerm_id(currentTerm);
    fetchClassInfo(payload.termId, payload.sessionId);
    fetchAssessmentsStart(payload);
  };

  const handleMenu = (data) => {
    return [
      {
        label: 'Edit Assessment',
        iconLeft: 'saf-edit-2',
        onClick: () => handleEdit(data.id),
      },
      {
        label: 'Delete Assessment',
        iconLeft: 'saf-trash',
        onClick: () => handleDelete(data),
      },
    ];
  };

  const assesmentList = listOfAssessments?.map((item) => {
    return {
      assessment_format_name: item.assessment_format.assessment_format_name,
      id: item.assessment_format.id,
      assessments: item.assessments_and_breakdowns.length
        ? item.assessments_and_breakdowns.map((elem) => {
            return {
              title: elem?.assessment.assessment_name,
              percent: elem?.assessment.percentage,
              color: darken(0.1, stringToHslColor(elem?.assessment.assessment_name, 70, 80)),
              order: elem?.assessment.assessment_order,
            };
          })
        : [
            {
              title: 'No assessments found',
              percent: 0,
              color: darken(0.1, stringToHslColor('No assessments found', 70, 80)),
            },
          ],
    };
  });

  const data = assesmentList.map((item) => {
    item.assessments.sort((a, b) => a.order - b.order);
    return item;
  });

  const handleDelete = (data) => {
    setAssessment(data);
    setDeleteModal(true);
  };

  const handleEdit = (id) => {
    const filteredObject = listOfAssessments.filter((item) => item.assessment_format.id === id)[0];
    setAssessment(filteredObject);
    history(`/edit-assessment/${filteredObject?.assessment_format?.id}`);
  };

  const { deleteloading, deleteAssessmentConfig } = useDeleteAssessment(
    () => setDeleteModal(false),
    () => fetchAssessmentsStart(),
  );

  return (
    <Wrapper
      render={(
        handlePagination,
        changePageSize,
        search,
        currentPage,
        pageSize,
        filter,
        allFilters,
        removeTag,
      ) => {
        const handleTerm = (e) => {
          filter(e, 'termId', filterCallback);
          setSession_id(e.session_id);
          setTerm_id(e.term_id);
        };

        let filtersKeys = [];
        let Tags = [];
        for (let key in allFilters) {
          filtersKeys.push(key);
          Tags.push({ key, value: allFilters[key] });
        }
        const tags = Tags.filter(
          (item) => item.key !== 'limit' && item.key !== 'offset' && item.key !== 'search',
        );

        const termTag = (arr) => {
          const termItem = arr.filter((item) => item.key === 'termId')[0];

          let selectedTerm = allTerms.filter(
            (term) => term.term_id === termItem.value.split(' ')[1],
          )[0];

          return (
            <Tag onClose={(e) => removeTag(termItem, removeCallback)} round spaceRight>
              {selectedTerm?.school_term_definition?.term_definition.id}
            </Tag>
          );
        };

        const classTag = (arr) => {
          const classItem = arr.filter((item) => item.key === 'classLevelId')[0];
          const filteredClass = listOfClassLevel?.filter((item) => item.id === classItem.value)[0];
          return (
            <Tag
              onClose={(e) => {
                removeTag(classItem, removeCallback);
                setClassLevelId('');
              }}
              round
              spaceRight
            >
              {filteredClass.short_name}
            </Tag>
          );
        };

        const aimTag = (arr) => {
          const aimItem = arr.filter((item) => item.key === 'armId')[0];
          const filteredAim =
            classArmList?.length &&
            classArmList?.filter((item) => item.id && item.id === aimItem.value)[0];
          return (
            <Tag
              onClose={(e) => {
                removeTag(aimItem, removeCallback);
                setArmId('');
              }}
              round
              spaceRight
            >
              {(filteredAim.name && filteredAim.name) || 'Aim'}
            </Tag>
          );
        };

        return (
          <Box margin="20px 0">
            <JoyrideComponent steps={data.length ? step1 : step2} />
            {/* <PageTitle>
              <Text bold title="Assessments" size={Theme.H6}>
                Assessments
              </Text>
            </PageTitle> */}

            <InforBubble
              // icon="saf-information"
              img={Chat}
              header="Explainer"
              info="Assessment format let teachers create breakdown of how many assessment would be given."
            />
            <Spacer space={30} />

            <Box>
              <Box>
                <Grid default="minmax(auto,300px) minmax(auto, 150px) auto max-content">
                  <Input
                    placeholder="Search assessments"
                    onKeyUp={(e) => search(e, searchCallback)}
                  />
                  <Select
                    placeholder="Select level"
                    style={{ width: '100%' }}
                    options={listOfClassLevel?.map((item) => {
                      return {
                        label: item.short_name,
                        value: item.id,
                      };
                    })}
                    onChange={(e) => {
                      setClassLevelId(e.value);
                      filter(e, 'classLevelId', filterCallback);
                    }}
                  />
                  <Box
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'right',
                      gap: '10px',
                    }}
                  >
                    <Button
                      onClick={() => history(`/term-profile/${currentTerm}?activeTab=1`)}
                      plain
                    >
                      Assign to Classes
                    </Button>
                    <Button
                      className="first_step"
                      // onClick={() => handleCreateModal(!createModal)}
                      onClick={() => {
                        history('/create-assessment');
                      }}
                    >
                      Add Assessment
                    </Button>
                  </Box>
                </Grid>
              </Box>

              {tags.length ? (
                <Box pad="30px 0px 10px 0px">
                  {filtersKeys.includes('termId') ? termTag(Tags) : null}
                  {filtersKeys.includes('classLevelId') ? classTag(Tags) : null}
                  {filtersKeys.includes('armId') ? aimTag(Tags) : null}
                </Box>
              ) : null}
              {isLoading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <Fragment>
                  {data.length ? (
                    <Fragment>
                      <Box margin="40px 0 0 0">
                        <Grid default="1fr 1fr 1fr 1fr" gap="20px">
                          {data.map((elem, index) => (
                            <TraitBox key={elem.order || index}>
                              <Box>
                                <Box pad="15px 15px">
                                  <Grid default="auto max-content" alignItems="center">
                                    <Box width="90%">
                                      <Text size="14px" style={{ fontWeight: '500' }}>
                                        {elem.assessment_format_name}
                                      </Text>
                                    </Box>
                                    <Box width="10%">
                                      <DropDown
                                        label={
                                          <Button
                                            color={Theme.PrimaryFade}
                                            fontColor={Theme.PrimaryGrey}
                                            pad="0 10px"
                                            icon={<i className="saf-more" />}
                                          />
                                        }
                                        menuAlign="bottom right"
                                        trigger="click"
                                        menuList={handleMenu({
                                          id: elem.id,
                                          name: elem.assessment_format_name,
                                        })}
                                        className="second_step"
                                      />
                                    </Box>
                                  </Grid>
                                </Box>
                                <Box pad="10px 15px">
                                  <Progress height="6px" options={elem.assessments} />
                                </Box>
                              </Box>
                            </TraitBox>
                          ))}
                        </Grid>
                      </Box>
                      <Box pad="20px" margin="40px 0 0 0">
                        {/* to be reintroduced when the api ggets paginated */}
                        {/* <FlexiPagination
                          pageCounts={pageOptions}
                          itemsDisplayed
                          total={total}
                          pageSize={pageSize}
                          onChange={(page) => handlePagination(page, () => filterCallback)}
                          changePageSize={(pageSize) => changePageSize(pageSize, filterCallback)}
                          current={currentPage}
                        /> */}
                      </Box>
                    </Fragment>
                  ) : (
                    <CustomEmptyState image={EmptyState} title="There are currently no records." />
                  )}
                </Fragment>
              )}
              {createModal ? (
                <CreateAssessment
                  open={createModal}
                  onClose={() => handleCreateModal(!createModal)}
                  createAssessment={createAssessment}
                  buttonLoading={buttonLoading}
                />
              ) : null}
              {editModal ? (
                <EditAssessment
                  open={editModal}
                  onClose={() => setEditModal(!editModal)}
                  createAssessment={createAssessment}
                  assessment={assessment}
                  buttonLoading={buttonLoading}
                  fetchAssessmentsStart={fetchAssessmentsStart}
                />
              ) : null}
            </Box>
            <DeleteModal
              isOpen={deleteModal}
              onClose={() => setDeleteModal(!deleteModal)}
              title="Delete Assessment"
              description={`This action will delete ${assessment.name} from the system`}
              isLoading={deleteloading}
              onDelete={() => deleteAssessmentConfig(assessment.id)}
            />
          </Box>
        );
      }}
    />
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: SelectButtonLoading,
  createModal: SelectCreateModal,
  isLoading: selectIsLoading,
  total: selectTotal,
  listOfAssessments: SelecListOfAssessments,
  listOfClassLevel: selectListOfClassLevel,
  listOfSessions: selectListOfSessions,
  classArmList: selectClassArmList,
  allTerms: selectAllTerms,
  currentSession: selectCurrentSession,
  currentTerm: selectCurrentTerm,
});

const mapDispatchToProps = (dispatch) => ({
  fetchAssessmentsStart: (data) => dispatch(fetchAssessmentsStart(data)),
  createAssessment: (data) => dispatch(createAssessmentStart(data)),
  handleCreateModal: (createModal) => dispatch(handleCreateModalAction(createModal)),

  fetchInvoicesClassLevel: () => dispatch(fetchInvoicesClassLevelStart()),
  fetchAllTerms: () => dispatch(fetchAllTermsStart()),
  fetchInvoicesSessions: () => dispatch(fetchInvoicesSessionsStart()),
  fetchInvoicesTerms: (sessionId) => dispatch(fetchInvoicesTermsStart(sessionId)),
  fetchClassInfo: (termId, sessionId) => dispatch(fetchClassInfoStart(termId, sessionId)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Assessments);
