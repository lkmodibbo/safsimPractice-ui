// @ts-nocheck
import {
  Box,
  Button,
  CardSection,
  Checkbox,
  DashCard,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  PageTitle,
  Spacer,
  Switch,
  Table,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { Fragment, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import useSubjectGroup from './hooks/useSubjectGroups';
import CreateSubject from './modal/createSubject';
import DeleteSubjectModal from './modal/deleteSubjectModal';

import MultiAssign from './modal/multiAssign';

import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { SubjectDto } from 'generated';
import {
  createSubjectStart,
  deleteSubjectStart,
  editSubjectStart,
  handleDeleteModalAction,
  handleModalAction,
} from 'redux/subjects/actions';
import {
  selectButtonLoading,
  selectDeleteModal,
  selectEditing,
  selectModal,
  selectTotal,
} from 'redux/subjects/selectors';
import useGetPaginatedSubjects from '../../../general-hooks/usePaginatedSubject';
import useBulkSubjectDelete from './hooks/useBulkSubjectDelete';
import { SubjectIProps, SubjectType } from './interfaces';
import BulkDeleteSubjectModal from './modal/bulkDeleteModal';

import PermissionChecker from 'components/permissionChecker';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import usePermissions from 'general-hooks/usePermissions';
import { PRIVILEGES } from 'utils/privileges';
import SubjectGroups from './grouping';
import AssignToGroup from './modal/assignToGroup';

const columns = [
  {
    title: 'S/N',
    dataIndex: 's/n',
    key: 's/n',
  },
  {
    title: 'Name',
    dataIndex: 'subject_name',
    key: 'subject_name',
  },
  {
    title: 'Abbreviation',
    dataIndex: 'abbrevation',
    key: 'abbrevation',
  },
  {
    title: 'Class level(s)',
    dataIndex: 'class_levels',
    key: 'class_levels',
  },
  {
    title: 'Subject Order',
    dataIndex: 'order',
    key: 'order',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new subject',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content:
      'Click on this action button to see options to edit, delete or assign a subject to a class level',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new subject',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new subject',
    disableBeacon: true,
  },
];

const Subjects = ({
  handleModal,
  modal,
  editing,
  createSubject,
  editSubject,
  buttonLoading,
  total,
  deleteSubject,
  deleteModal,
  handleDeleteModal,
}: SubjectIProps) => {
  const [subjectData, setSubjectData] = useState({} as SubjectType);
  const [assignMultiple, setAssignMultiple] = useState<boolean>(false);
  const [bulkdelete, setBulkDelete] = useState<boolean>(false);
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectDto[]>([]);
  const [assignGroup, setAssignGroup] = useState<boolean>(false);

  const { currentTerm } = useCurrentTermGet();

  const {
    loading,
    subjects: listOfSubjects,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    getAllSubjects,
  } = useGetPaginatedSubjects();

  const {
    fetchListGroup,
    toggleSubjectGrouping,
    editGroup,
    buttonLoading: buttonLoadingGroup,
    subjectGroups,
    isSubjectGrouping,
  } = useSubjectGroup({ termId: currentTerm?.term_id });

  const { bulkDeleteSubject, deleteLoader } = useBulkSubjectDelete(
    () => getAllSubjects(),
    () => onBulkDeleteModalClose(),
  );

  const { classLevels } = useClassLevelsFetch();

  const classLevelOptions = classLevels
    .filter((level) => level.active_status.toLowerCase() === 'active')
    .map((level) => ({
      value: level.id,
      label: level.short_name,
    }));

  const tableData =
    listOfSubjects &&
    listOfSubjects.map((item) => {
      return {
        id: item.id,
        subject_name: item.subject_name,
        unit: item.units ? item.units : '--/--',
        abbrevation: item.abbreviation,
        short_name: item.short_name,
        alias: item.subject_alias ? item.subject_alias : '--/--',
        tags: item.tags ? item.tags.split(',') : null,
        class_levels: item.class_levels ? item.class_levels : [],
        order: item.subject_order,
      };
    });

  const [isLevelAssign, setIsLevelAssign] = useState(false);

  const handleEdit = (id: string, isAssign?: boolean) => {
    const subject = listOfSubjects.filter((item) => {
      return item.id === id;
    })[0];
    if (isAssign) setIsLevelAssign(true);
    setSubjectData(subject as SubjectType);
    handleModal(!modal, true);
  };

  const handleDelete = (id) => {
    const subject = listOfSubjects.filter((item) => {
      return item.id === id;
    })[0];

    setSubjectData(subject as SubjectType);
    handleDeleteModal(!deleteModal);
  };

  const { checkPermission } = usePermissions();

  const subjectConfigCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_CREATE),
    [checkPermission],
  );
  const subjectConfigEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_EDIT),
    [checkPermission],
  );
  const subjectConfigDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_DELETE),
    [checkPermission],
  );
  const subjectConfigView_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_VIEW),
    [checkPermission],
  );
  const subjectAssignLevel_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_DELETE),
    [checkPermission],
  );
  const subjectGroupConfigCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_GROUP_CONFIG_CREATE),
    [checkPermission],
  );
  const subjectGroupConfigEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_GROUP_CONFIG_EDIT),
    [checkPermission],
  );
  const subjectGroupConfigDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_GROUP_CONFIG_DELETE),
    [checkPermission],
  );
  const subjectGroupConfigView_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_GROUP_CONFIG_VIEW),
    [checkPermission],
  );

  const handleMenu = (id) => {
    return [
      {
        onClick: () => handleEdit(id),
        label: 'Edit Subject',
        iconLeft: 'saf-edit-2',
        privilege: subjectConfigEdit_P,
      },
      {
        onClick: () => handleEdit(id, true),
        label: 'Assign to Level',
        iconLeft: 'saf-archive-book',
        privilege: subjectConfigEdit_P,
      },
      {
        onClick: () => handleDelete(id),
        label: 'Delete Subject',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
        privilege: subjectConfigDelete_P,
      },
    ];
  };

  const handleClose = () => {
    setSubjectData({} as SubjectType);
    setIsLevelAssign(false);
    handleModal(false);
    handleDeleteModal(false);
  };

  const onBulkDeleteModalClose = () => {
    setSelectedSubjects([]);
    setBulkDelete(false);
  };

  const handleCreateModal = () => {
    setSubjectData({} as SubjectType);
    handleModal(!modal);
  };

  const handleSelectAll = (e) => {
    e.stopPropagation();

    if (e.target.checked) {
      listOfSubjects.forEach((subj) =>
        setSelectedSubjects((prev) => [...prev.filter(({ id }) => id !== subj.id), subj]),
      );
    } else {
      listOfSubjects.forEach((subj) =>
        setSelectedSubjects((prev) => prev.filter(({ id }) => id !== subj.id)),
      );
    }
  };

  const handleSingleSelection = (e, elem) => {
    e.stopPropagation();
    if (e.target.checked) {
      setSelectedSubjects((prev) => [...prev.filter(({ id }) => id !== elem.id), elem]);
    } else {
      setSelectedSubjects((prev) => prev.filter(({ id }) => id !== elem.id));
    }
  };

  const handleAssignMultipleModal = () => {
    setAssignMultiple(!assignMultiple);
  };

  const ischecked = (id: string) => selectedSubjects.findIndex((item) => item.id === id) !== -1;

  const allIsChecked =
    listOfSubjects.filter((sub) => !!selectedSubjects.find(({ id }) => sub.id === id)).length ===
    listOfSubjects.length;

  const removeSelectedSubject = (subId: string) => {
    setSelectedSubjects((prev) => prev.filter(({ id }) => id !== subId));
  };

  const [activeTab, setActiveTab] = useState<number>(0);

  return (
    <>
      <Box pad="30px 36px">
        <PageTitle>
          <Text bold title="Subjects" size={Theme.H6}>
            Subjects
          </Text>
        </PageTitle>

        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Subjects`}
        />
        <Spacer space={30} />

        <Box margin="0 0 0 0">
          <Box
            pad="12px"
            background={Theme.PrimaryFade}
            margin="0 0 30px 0"
            style={{ borderRadius: Theme.SecondaryRadius }}
          >
            <Switch
              label={
                <>
                  <Text block size="14px" style={{ fontWeight: '500' }}>
                    Use subject grouping
                  </Text>
                  <Spacer space={3} />
                  <Text size={Theme.Paragraph}>
                    This enables you to group subjects in the ways that are most useful to you,
                    using criteria of your choice to define the groups.
                  </Text>
                </>
              }
              elevate="high"
              size={13}
              checked={isSubjectGrouping}
              onChange={(e) => {
                e.stopPropagation();
                toggleSubjectGrouping(setActiveTab);
              }}
            />
          </Box>
          <Tabs activeTab={activeTab} padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
            {subjectConfigView_P ? (
              <Box label="Subject list" persist={false}>
                <>
                  <Grid default="1fr 1fr 1fr 1fr">
                    <DashCard icon iconColor={Theme.SecondaryColor} color="white">
                      <CardSection bottomLeft>
                        <Text block size="24px">
                          {tableData.length}
                        </Text>
                        <Spacer />
                        <Text size="12px">Total no. of Subjects</Text>
                      </CardSection>
                    </DashCard>
                  </Grid>

                  <Spacer space={30} />

                  <Box margin="0 0 18px 0">
                    <Grid default="minmax(auto, 400px) auto max-content">
                      <Input
                        name="search"
                        placeholder="search subjects"
                        onChange={(e) => setSearchText(e.target.value)}
                      />
                      <Box />
                      <PermissionChecker permission={subjectConfigCreate_P}>
                        <Box>
                          <Button className="first_step" onClick={handleCreateModal}>
                            Add Subject
                          </Button>
                        </Box>
                      </PermissionChecker>
                    </Grid>
                  </Box>

                  {selectedSubjects.length ? (
                    <Box
                      style={{
                        borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                    >
                      <Box
                        pad="10px"
                        display="flex"
                        style={{ alignItems: 'center', justifyContent: 'flex-end' }}
                      >
                        <Text>
                          <strong>{`${selectedSubjects.length} subjects`}</strong> selected in total
                        </Text>
                        {isSubjectGrouping && subjectGroups.length && (
                          <Button
                            iconLeft={<i className="saf-shield" />}
                            pale
                            color={Theme.PrimaryOrange}
                            fontColor={Theme.PrimaryOrange}
                            spaceLeft
                            spaceRight
                            onClick={() => setAssignGroup(true)}
                          >
                            Assign to group
                          </Button>
                        )}

                        <PermissionChecker permission={subjectConfigDelete_P}>
                          <Button
                            iconLeft={<i className="saf-trash" />}
                            pale
                            color={Theme.PrimaryRed}
                            fontColor={Theme.PrimaryRed}
                            onClick={() => setBulkDelete(true)}
                            spaceLeft
                            spaceRight
                          >
                            Delete subjects
                          </Button>
                        </PermissionChecker>
                        <PermissionChecker permission={subjectAssignLevel_P}>
                          <Button
                            pale
                            onClick={handleAssignMultipleModal}
                            spaceLeft
                            iconLeft={<i className="saf-archive-tick" />}
                          >
                            {' '}
                            Assign subjects
                          </Button>
                        </PermissionChecker>
                      </Box>
                    </Box>
                  ) : null}

                  {loading ? (
                    <Box pad="150px 0">
                      <Loader color={Theme.PrimaryColor} section />
                    </Box>
                  ) : (
                    <Fragment>
                      {tableData.length ? (
                        <Fragment>
                          <Table naked striped cellPad="12px 15px">
                            <table>
                              <thead>
                                <tr>
                                  <th>
                                    <Checkbox
                                      size="15px"
                                      elevate="high"
                                      checked={allIsChecked}
                                      onChange={handleSelectAll}
                                    />
                                  </th>
                                  {columns &&
                                    columns.map((elem, index) => {
                                      return (
                                        <th key={elem.key ? elem.key : index}>{elem.title}</th>
                                      );
                                    })}
                                </tr>
                              </thead>
                              <tbody>
                                {tableData
                                  .map((elem, index) => {
                                    const tag = elem.tags;
                                    const name = elem.subject_name;
                                    const abbrv = elem.abbrevation;
                                    const shortname = elem.short_name;
                                    const order = elem.order;
                                    const class_levels = elem.class_levels?.map(
                                      (class_level) => class_level.short_name,
                                    );

                                    const id = elem.id;

                                    return (
                                      <tr key={index}>
                                        <td key="muliCheck" data-label="muliCheck">
                                          <Checkbox
                                            size="15px"
                                            elevate="high"
                                            checked={
                                              !!selectedSubjects.find((sub) => sub.id === id)
                                            }
                                            onClick={(e) => handleSingleSelection(e, elem)}
                                          />
                                        </td>
                                        <td key="s/n" data-label="s/n">
                                          {index + 1}
                                        </td>
                                        <td key="subject_name" data-label="subject_name">
                                          {name}
                                        </td>
                                        <td key="abbrevation" data-label="abbrevation">
                                          {abbrv}
                                        </td>
                                        <td key="class_levels" data-label="class_levels">
                                          {class_levels.join(', ')}
                                        </td>
                                        <td key="tag" data-label="tag">
                                          {order}
                                        </td>
                                        <td key="action" data-label="action">
                                          <DropDown
                                            label={
                                              <Box
                                                round
                                                background={Theme.PrimaryFade}
                                                fontColor={Theme.PrimaryGrey}
                                                pad="2px 5px"
                                              >
                                                <i className="saf-more" />
                                              </Box>
                                            }
                                            menuAlign="bottom right"
                                            className="second_step"
                                            menuList={handleMenu(id)}
                                          />
                                        </td>
                                      </tr>
                                    );
                                  })
                                  .sort((a, b) => a.subject_order - b.subject_order)}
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
                          image={EmptyState}
                          title="There are currently no subjects."
                          action={
                            <PermissionChecker permission={subjectConfigCreate_P}>
                              <Box align="center">
                                <Button className="third_step" onClick={() => handleModal(!modal)}>
                                  Add Subject
                                </Button>
                              </Box>
                            </PermissionChecker>
                          }
                        />
                      )}
                    </Fragment>
                  )}
                </>
              </Box>
            ) : null}
            {isSubjectGrouping && subjectGroupConfigView_P && (
              <Box label="Grouping" persist={false}>
                <SubjectGroups />
              </Box>
            )}
          </Tabs>
        </Box>
        {modal ? (
          <CreateSubject
            open={modal}
            editing={editing}
            buttonLoading={buttonLoading}
            createSubject={createSubject}
            onClose={handleClose}
            subjectData={subjectData}
            editSubject={editSubject}
            levelOptions={classLevelOptions}
            isLevelAssign={isLevelAssign}
            setIsLevelAssign={setIsLevelAssign}
            getAllSubjects={getAllSubjects}
          />
        ) : null}

        {deleteModal ? (
          <DeleteSubjectModal
            open={deleteModal}
            buttonLoading={buttonLoading}
            deleteSubject={() =>
              deleteSubject({ id: subjectData.id, callback: () => getAllSubjects() })
            }
            onClose={handleClose}
            subjectData={subjectData}
          />
        ) : null}

        <MultiAssign
          open={assignMultiple}
          close={() => setAssignMultiple(!assignMultiple)}
          levelOptions={classLevelOptions}
          subjects={selectedSubjects}
          setMultiSubjects={setSelectedSubjects}
          getAllSubjects={getAllSubjects}
        />
        <BulkDeleteSubjectModal
          open={bulkdelete}
          close={() => setBulkDelete(false)}
          deleteLoader={deleteLoader}
          allSubjects={selectedSubjects}
          bulkDeleteSubject={bulkDeleteSubject}
          removeSelectedSubject={removeSelectedSubject}
        />
        {assignGroup && (
          <AssignToGroup
            subjectGroups={subjectGroups}
            buttonLoading={buttonLoadingGroup}
            open={assignGroup}
            fetchListGroup={fetchListGroup}
            editGroup={editGroup}
            selectedSubjects={selectedSubjects}
            close={() => setAssignGroup(false)}
          />
        )}
      </Box>
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  modal: selectModal,
  editing: selectEditing,
  deleteModal: selectDeleteModal,
  buttonLoading: selectButtonLoading,
  total: selectTotal,
});

const mapDispatchToProps = (dispatch) => ({
  handleModal: (modal, editing) => dispatch(handleModalAction(modal, editing)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteModalAction(deleteModal)),
  createSubject: (data) => dispatch(createSubjectStart(data)),
  editSubject: (data) => dispatch(editSubjectStart(data)),
  deleteSubject: (id) => dispatch(deleteSubjectStart(id)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Subjects);
