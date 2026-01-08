import {
  Box,
  Button,
  CardSection,
  DashCard,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import usePermissions from 'general-hooks/usePermissions';
import { SubjectGroupDto } from 'generated';
import { useEffect, useMemo, useState } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import useGetPaginatedSubjects from '../../../general-hooks/usePaginatedSubject';
import useSubjectGroup from './hooks/useSubjectGroups';
import AssignSubject from './modal/assignSubject';
import CreateGroup from './modal/createGroup';
import Ungroup from './modal/ungroup';

interface IProps {
  title?: string;
  weight?: number;
  requires_subject_weight?: boolean;
}

const SubjectTAG = ({ title, weight, requires_subject_weight }: IProps) => {
  return (
    <Box
      display="flex"
      margin="0 5px 0 "
      round
      pad="8px 10px"
      background={Theme.PrimaryFade}
      style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, alignItems: 'center' }}
    >
      <Text>{title}</Text>
      {weight && requires_subject_weight && (
        <Text style={{ marginLeft: '10px', fontWeight: '600' }}>{weight}</Text>
      )}
    </Box>
  );
};

const SubjectGroups = () => {
  const [createGroupModal, setCreateGroupModal] = useState<boolean>(false);
  const [assignSub, setAssignSub] = useState<boolean>(false);
  const [ungroup, setUngroup] = useState<boolean>(false);
  // const [selectedTerm, setSelectedTerm] = useState<SelectOptionType>(null);

  const {
    groupedTermsBySessions,
    allTerms,
    selectTermOptions,
    sessionValue,
    setSessionValue,
    setSelectTermOptions,
    selectedTerm,
    currentTermDTO,
    setSelectedTerm,
  } = useGroupTermsBySessions({});

  const {
    fetchListGroup,
    createGroup,
    editGroupName,
    editGroup,
    deleteGroup,
    subjectGroups,
    loading,
    buttonLoading,
  } = useSubjectGroup({ termId: selectedTerm?.value?.term_id });

  const {
    subjects: listOfSubjects,
    loading: subjectsLoading,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    getAllSubjects,
  } = useGetPaginatedSubjects();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SubjectGroupDto[]>([]);

  const [selectedData, setSelectedData] = useState<SubjectGroupDto | null>(null);

  useEffect(() => {
    setSearchResults(subjectGroups);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectGroups]);

  const handleSearch = (value) => {
    const query = value.toLowerCase();
    setSearchQuery(query);

    const filteredResults = subjectGroups.filter((item: SubjectGroupDto) =>
      item.name?.toLowerCase().includes(query),
    );
    setSearchResults(filteredResults);
  };

  const { checkPermission } = usePermissions();

  const subjectGroupConfigCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_CREATE),
    [checkPermission],
  );
  const subjectGroupConfigEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_CREATE),
    [checkPermission],
  );
  const subjectGroupConfigDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.SUBJECT_CONFIG_CREATE),
    [checkPermission],
  );

  return (
    <Box>
      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <Grid default="1fr 1fr 1fr 1fr">
            <DashCard icon iconColor={Theme.PrimaryOrange} color="white">
              <CardSection bottomLeft>
                <Text block size="24px">
                  {searchResults?.length}
                </Text>
                <Spacer />
                <Text size="12px">Total no. of Groups</Text>
              </CardSection>
            </DashCard>
          </Grid>
          <Spacer space={30} />
          <Box margin="0 0 18px 0">
            <Grid default="repeat(4, 1fr)">
              {subjectGroups.length ? (
                <Input
                  onChange={(e) => handleSearch(e.target.value)}
                  value={searchQuery}
                  name="search"
                  placeholder="search group"
                />
              ) : (
                <Box />
              )}
              <Box>
                <Select
                  placeholder="Select term"
                  value={selectedTerm}
                  options={allTerms?.map((item) => {
                    return {
                      label: `${item?.school_term_definition?.term_definition?.description} (${item?.session?.id})`,
                      value: item,
                      extra: item,
                    };
                  })}
                  onChange={(e) => setSelectedTerm(e)}
                />
              </Box>

              <Box />
              <PermissionChecker permission={subjectGroupConfigCreate_P}>
                <Box>
                  <Button onClick={() => setCreateGroupModal(true)}>Create group</Button>
                </Box>
              </PermissionChecker>
            </Grid>
          </Box>
          <Spacer space={15} />
          {searchResults.length ? (
            <Grid default="1fr">
              {searchResults.map((item: SubjectGroupDto) => (
                <Box
                  key={item.id}
                  style={{
                    borderRadius: Theme.SecondaryRadius,
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    overflow: 'hidden',
                  }}
                >
                  {/* headers */}
                  <Box
                    pad="15px"
                    display="flex"
                    style={{
                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    {/* info */}
                    <Box display="flex" style={{ alignItems: 'center' }}>
                      <Text size="14px" style={{ fontWeight: '500' }}>
                        {item.name}
                      </Text>
                      <Text size={Theme.Small} style={{ padding: '0 10px' }}>
                        {' '}
                        &#x2022;{' '}
                      </Text>
                      <Text size={Theme.Paragraph}>{item.subjects?.length || 0} subjects</Text>
                    </Box>
                    {/* actions */}
                    <Box display="flex" style={{ alignItems: 'center' }}>
                      <PermissionChecker permission={subjectGroupConfigEdit_P}>
                        <Button
                          pale
                          className="first_step"
                          color="rgba(0,0,0,0)"
                          fontColor="#0066F5"
                          iconLeft={<span className="saf-edit-2" />}
                          spaceRight
                          onClick={() => {
                            setSelectedData(item);
                            setCreateGroupModal(true);
                          }}
                        >
                          Edit name
                        </Button>
                      </PermissionChecker>

                      <PermissionChecker permission={subjectGroupConfigDelete_P}>
                        <Button
                          pale
                          className="first_step"
                          color="rgba(0,0,0,0)"
                          fontColor={Theme.PrimaryOrange}
                          iconLeft={<span className="saf-shield-slash" />}
                          spaceRight
                          onClick={() => {
                            setUngroup(true);
                            setSelectedData(item);
                          }}
                        >
                          Ungroup
                        </Button>
                      </PermissionChecker>
                      <PermissionChecker permission={subjectGroupConfigEdit_P}>
                        <Button
                          className="first_step"
                          color={Theme.PrimaryFontColor}
                          iconLeft={<span className="saf-add" />}
                          onClick={() => {
                            setSelectedData(item);
                            setAssignSub(true);
                          }}
                        >
                          Add/Update subject
                        </Button>
                      </PermissionChecker>
                    </Box>
                  </Box>

                  {/* body */}
                  <Box pad="15px">
                    <Text size={Theme.Paragraph} style={{ fontWeight: '500' }}>
                      {' '}
                      Assigned subjects{' '}
                    </Text>

                    <Box pad="10px 0" display="flex">
                      {item.subjects?.map((subject) => (
                        <SubjectTAG
                          key={subject.id}
                          requires_subject_weight={item.requires_subject_weight}
                          title={subject?.name}
                          weight={subject?.weight}
                        />
                      ))}
                    </Box>
                  </Box>
                </Box>
              ))}
            </Grid>
          ) : (
            <>
              {searchQuery ? (
                <CustomEmptyState
                  image={EmptyState}
                  title="The item you are looking does not exist, please search for another item"
                />
              ) : (
                <CustomEmptyState
                  image={EmptyState}
                  title="There are currently no subjects Grougs."
                  action={
                    <PermissionChecker permission={subjectGroupConfigCreate_P}>
                      <Box align="center">
                        <Button className="third_step" onClick={() => setCreateGroupModal(true)}>
                          Create group
                        </Button>
                      </Box>
                    </PermissionChecker>
                  }
                />
              )}
            </>
          )}
        </>
      )}

      {createGroupModal && (
        <CreateGroup
          fetchListGroup={fetchListGroup}
          createGroup={createGroup}
          editGroupName={editGroupName}
          open={createGroupModal}
          buttonLoading={buttonLoading}
          selectedData={selectedData}
          selectedTerm={selectedTerm}
          close={() => {
            setCreateGroupModal(false);
            setSelectedData(null);
          }}
        />
      )}

      {assignSub && (
        <AssignSubject
          buttonLoading={buttonLoading}
          selectedData={selectedData}
          fetchListGroup={fetchListGroup}
          editGroup={editGroup}
          listOfSubjects={listOfSubjects}
          selectedTerm={selectedTerm}
          open={assignSub}
          close={() => {
            setSelectedData(null);
            setAssignSub(false);
            setOffset(0);
          }}
          {...{
            subjectsLoading,
            setSearchText,
            limit,
            setOffset,
            setLimit,
            totalElements,
            page,
            pageOptions,
          }}
        />
      )}

      <Ungroup
        fetchListGroup={fetchListGroup}
        selectedData={selectedData}
        deleteGroup={deleteGroup}
        open={ungroup}
        buttonLoading={buttonLoading}
        close={() => {
          setUngroup(false);
          setSelectedData(null);
        }}
      />
    </Box>
  );
};

export default SubjectGroups;
