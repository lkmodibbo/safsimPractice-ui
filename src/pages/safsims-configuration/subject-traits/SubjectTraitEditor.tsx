import {
  Box,
  Button,
  Grid,
  Input,
  Loader,
  PageTitle,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useAllSubjectsFetch from 'general-hooks/useAllSubjectsFetch';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { SubjectDto, SubjectTraitDto } from 'generated';
import moment from 'moment';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import EmptyState from '../../../assets/event-empty.svg';
import { StudentBox } from '../classArmProfile/styles';
import { ResultBookLayout } from '../classArmProfile/styles/result';
import SubjectTraitItem from './components/subjectTraitItem';
import useSubjectTraits from './hooks/useSubjectTraits';
import SubjectTraitModal from './modals/SubjectTraitModal';
import { SubjectTraitContainer } from './styles';

type IProps = {
  form?: any;
};

const SubjectTraitEditor = ({ form }: IProps) => {
  const { groupId } = useParams();
  const {
    groupInfo,
    saved,
    setSaved,
    createGroupName,
    fetchSubjectTrait,
    traitGroups,
    subjectTraits,
    loading,
    buttonLoading,
    createSubjectTrait,
    editSubjectTrait,
    fetchAllSubjectTraitGroups,
    setSearchText: setSearch,
    setGroupInfo,
    debouncedSearchText,
    deleteSubjectTrait,
    editGroupName,
  } = useSubjectTraits();

  const { classLevels } = useClassLevelsFetch();
  const [classLevelId, setClassLevelId] = useState<string>('');
  const [subject, setSubject] = useState<SubjectDto | null>(null);
  const [addTraitModal, setAddTraitModal] = useState<boolean>(false);
  const [editData, setEditData] = useState<SubjectTraitDto[] | null>(null);
  const [isDeleteModal, setIsDeleteModal] = useState<boolean>(false);
  const [traitToDelete, setTraitToDelete] = useState<string | undefined>('');
  const [isEdit, setIsEdit] = useState<boolean>(false);

  const {
    fetchSubjects,
    subjects,
    loading: loadingSubjects,
    setSearchText,
  } = useAllSubjectsFetch();

  const { getFieldProps, getFieldError, validateFields } = form;

  const handleSubjectSelect = (data: SubjectDto) => {
    setSubject(data);
  };

  const handleGroupName = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          group_name: values?.group_name,
        };
        createGroupName(data);
      }
    });
  };

  const handleEditTrait = (item) => {
    setAddTraitModal(true);
    setEditData(item);
  };

  const closeModal = () => {
    setEditData(null);
    setAddTraitModal(false);
    document.body.style.overflow = 'auto';
  };

  const groupNameEdit = () => {
    setIsEdit(!isEdit);
  };

  const closeEditGroupName = () => {
    setIsEdit(!isEdit);
    fetchAllSubjectTraitGroups();
  };

  const onEditGroupName = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          new_name: values?.group_name,
          subject_trait_group_id: groupInfo?.id,
        };
        editGroupName(data, closeEditGroupName);
      }
    });
  };

  useEffect(() => {
    if (groupId) {
      fetchAllSubjectTraitGroups();
    }
  }, [fetchAllSubjectTraitGroups, groupId]);

  useEffect(() => {
    if (traitGroups && groupId) {
      const activeGroup = traitGroups.find((item: SubjectTraitDto) => item.id === groupId) || null;
      setGroupInfo(activeGroup);
      setSaved(true);
    }
  }, [groupId, setGroupInfo, setSaved, traitGroups]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    const data = {
      subjectId: subject?.id,
      subjectGroupId: groupInfo?.id,
      classLevelId,
      search: debouncedSearchText,
    };
    if (subject && data.subjectId && data.subjectGroupId) {
      fetchSubjectTrait(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupInfo?.id, subject?.id, classLevelId, debouncedSearchText]);

  return (
    <Box pad="10px 20px">
      <PageTitle>
        <Text size={Theme.H6}> {groupId ? 'Edit' : 'Create'} Subject Trait</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/performance-config`, text: 'Subject Traits' }]}
        last={` ${groupId ? 'Edit' : 'Create'} trait`}
      />
      <Spacer space={30} />
      {!groupId && (
        <Grid default="minmax(auto, 280px) minmax(auto, 100px)" sm="1fr">
          <PrimaryInput
            placeholder="Enter trait name"
            label="Traits Group Name"
            disabled={saved}
            {...getFieldProps('group_name', {
              initialValue: groupId ? groupInfo?.group_name : '',
              rules: [{ required: true }],
            })}
          />
          {!saved && <Button onClick={handleGroupName}>Save</Button>}
        </Grid>
      )}
      {groupId && (
        <Box>
          {isEdit ? (
            <Grid default="minmax(auto, 280px) max-content minmax(auto, 100px)" sm="1fr">
              <PrimaryInput
                placeholder="Enter new group name"
                label="Traits Group Name"
                error={getFieldError('group_name') ? 'Trait Group name is required' : null}
                {...getFieldProps('group_name', {
                  initialValue: groupId ? groupInfo?.group_name : '',
                  rules: [{ required: true }],
                })}
              />

              <Button
                pale
                onClick={closeEditGroupName}
                color={Theme.PrimaryGrey}
                fontColor={Theme.PrimaryFontColor}
              >
                Cancel
              </Button>
              <Button onClick={onEditGroupName} progress={buttonLoading}>
                Update
              </Button>
            </Grid>
          ) : (
            groupInfo && (
              <Box>
                <Text bold size={Theme.H6}>
                  {groupInfo?.group_name}
                </Text>
                <Text
                  onClick={groupNameEdit}
                  style={{ cursor: 'pointer', marginLeft: '5px' }}
                  color={Theme.PrimaryColor}
                  size={Theme.H6}
                >
                  <i className="saf-edit-2" />
                </Text>
              </Box>
            )
          )}
        </Box>
      )}
      <Spacer space={30} />
      {saved && (
        <ResultBookLayout>
          <div className="gb_area">
            <div className="gb_leftpane">
              <div className="gb_title">
                <Input
                  type="search"
                  onKeyUp={(e) => setSearchText(e.target.value)}
                  block
                  placeholder="Search Subject"
                  iconLeft="saf-search-normal"
                />
              </div>

              <div className="gb_scroll">
                {loadingSubjects ? (
                  <Loader color={Theme.PrimaryColor} section />
                ) : (
                  <>
                    {' '}
                    {(subjects.length || 0) > 0 &&
                      subjects
                        .sort((a, b) => {
                          const nameA = a.subject_name || '';
                          const nameB = b.subject_name || '';
                          return nameA.localeCompare(nameB);
                        })
                        .map((elem, index) => {
                          return (
                            <StudentBox
                              key={index}
                              name={elem.subject_name}
                              onClick={() => handleSubjectSelect(elem)}
                              active={subject && subject?.id === elem.id}
                              pale
                            />
                          );
                        })}
                  </>
                )}
              </div>
            </div>
            <div className="gb_assess">
              {subject ? (
                <>
                  <div className="gb_student">{subject?.subject_name}</div>
                  <Box pad="20px">
                    <Grid default="1fr 1fr 1fr">
                      <Input
                        type="search"
                        onKeyUp={(e) => setSearch(e.target.value)}
                        block
                        placeholder="Search trait"
                        iconLeft="saf-search-normal"
                      />
                      <Select
                        placeholder="Select class level"
                        options={classLevels?.map((level) => ({
                          label: level.short_name,
                          value: level.id,
                        }))}
                        onChange={(level) => setClassLevelId(level?.value)}
                      />
                      <Box align="right">
                        <Button
                          iconLeft={<i className="saf-add" />}
                          onClick={() => setAddTraitModal(!addTraitModal)}
                        >
                          Add Trait
                        </Button>
                      </Box>
                    </Grid>
                    <Spacer space={20} />
                    {loading ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : subjectTraits && subjectTraits.length > 0 ? (
                      <SubjectTraitContainer>
                        {subjectTraits.map((trait, index) => {
                          const date = moment(trait.date_created).format('D MMMM, YYYY');
                          return (
                            <SubjectTraitItem
                              key={index}
                              traitTitle={trait.title}
                              traitClass={trait.class_levels}
                              dateCreated={date}
                              onEditClick={() => handleEditTrait(trait)}
                              groupId={groupId}
                              handleDelete={() => {
                                setIsDeleteModal(true);
                                setTraitToDelete(trait.id);
                              }}
                            />
                          );
                        })}
                      </SubjectTraitContainer>
                    ) : (
                      <CustomEmptyState
                        image={EmptyState}
                        title="There are currently no traits."
                        info="You have not added any trait to this subject"
                      />
                    )}
                  </Box>
                </>
              ) : null}
            </div>
          </div>
        </ResultBookLayout>
      )}
      {addTraitModal && (
        <SubjectTraitModal
          isOpen={addTraitModal}
          onClose={closeModal}
          editData={editData}
          subjectId={subject?.id}
          subjectGroupId={groupInfo?.id}
          classLevelList={classLevels}
          createSubjectTrait={createSubjectTrait}
          editSubjectTrait={editSubjectTrait}
          buttonLoading={buttonLoading}
          fetchSubjectTrait={fetchSubjectTrait}
        />
      )}
      {isDeleteModal && (
        <DeleteModal
          isOpen={isDeleteModal}
          onClose={() => {
            setIsDeleteModal(false);
            setTraitToDelete('');
          }}
          title="Delete trait"
          description="This action will delete this trait from the subject"
          isLoading={buttonLoading}
          onDelete={() => {
            const data = { subjectId: subject?.id, subjectGroupId: groupInfo?.id };
            deleteSubjectTrait(traitToDelete, () => {
              fetchSubjectTrait(data);
              setIsDeleteModal(false);
              setTraitToDelete('');
            });
          }}
        />
      )}
    </Box>
  );
};

export default createForm()(SubjectTraitEditor);
