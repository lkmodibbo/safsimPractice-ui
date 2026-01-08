import { Box, Button, Grid, Input, Loader, Notify, Spacer, Tag, Text } from '@flexisaf/flexibull2';
import Empty_Exam from 'assets/empty_exam.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { SubjectDto } from 'generated';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffClassView } from 'redux/users/selectors';
import styled from 'styled-components';
import useSubjectsByTeacherFetch from '../../../general-hooks/useSubjectsByTeacherFetch';
import QuestionBulkUpload from '../modals/bulkUploadQuestion';
import CreateQuestion from '../modals/createQuestion';

export type SubjectClassLevelDto = { classLevelId: string; classLevelName: string };

export type SubjectAccessListDto = {
  subject_name: string;
  subject_id: string;
  subject_code?: string;
  classLevelList: SubjectClassLevelDto[];
};

const SubjectBox = styled(Box)`
  background-color: ${Theme.PrimaryWhite};
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  width: 100%;
  cursor: pointer;
  overflow: hidden;

  &:hover {
    background-color: #fafafa;
    border: 1px solid ${Theme.PrimaryGrey};
    box-shadow: 0 5px 5px rgba(0, 0, 0, 0.1);
    transition: border 0.6s linear;
  }
`;

const capitalizeWords = (str) => {
  return str
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const QuestionBank = () => {
  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const [createQuestion, setCreateQuestion] = useState(false);
  const { loading, subjectsByTeacher } = useSubjectsByTeacherFetch();
  const [displaySubjects, setDisplaySubjects] = useState<SubjectDto[]>(subjectsByTeacher);
  const [openBulkModal, setOpenBulkModal] = useState<boolean>(false);

  useEffect(() => {
    setDisplaySubjects(subjectsByTeacher);
  }, [subjectsByTeacher]);

  const history = useNavigate();

  const handleRedirect = (subject: SubjectDto) => {
    if (!subject?.class_levels?.length) {
      Notify('This subject has no class levels assigned to it.', { status: 'error' });
    } else history(`/cbt/subject/${subject.id}`);
  };

  const [searchText, setSearchText] = useState<string>('');

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchText(val);
    const match = subjectsByTeacher.filter(
      (subject) =>
        subject?.short_name?.toLowerCase().includes(val.toLowerCase()) ||
        subject?.subject_name?.toLowerCase().includes(val.toLowerCase()),
    );
    setDisplaySubjects(match);
  };

  const redirectLevel = (id: string, subject: SubjectDto) => {
    history(`/cbt/subject/${subject.id}?level=${id}`);
  };

  // ######   S T A R T  :   S U B J E C T   T E A C H E R   L O G I C
  const staffVisibleClasses = useSelector(selectCurrentStaffClassView);
  const subjectAccessList = useMemo(() => {
    const dic: Record<
      string,
      {
        subject_name: string;
        subject_id: string;
        subject_code?: string;
        classLevelList: Record<string, SubjectClassLevelDto>;
      }
    > = {};

    staffVisibleClasses?.map((x) => {
      const classLevel: Record<string, SubjectClassLevelDto> = {};
      classLevel[x?.class_level] = {
        classLevelId: x?.class_level,
        classLevelName: x?.class_level_name,
      };

      x?.subjects?.map((y) => {
        if (!dic[y?.subject_id]) {
          dic[y?.subject_id] = { ...y, classLevelList: classLevel };
        } else {
          dic[y?.subject_id]['classLevelList'][x?.class_level] = {
            classLevelId: x?.class_level,
            classLevelName: x?.class_level_name,
          };
        }
      });
    });

    return Object.values(dic).map((item) => ({
      ...item,
      classLevelList: Object.values(item?.classLevelList),
    }));
  }, [staffVisibleClasses]);
  // ######   E N D  :   S U B J E C T   T E A C H E R   L O G I C

  const modiSubjectList = useMemo(
    () =>
      subjectsByTeacher?.filter(
        (item) =>
          (subjectAccessList?.find((x) => x?.subject_id === item?.id)?.subject_id ? true : false) ||
          isSchoolAdmin ||
          isSuperAdmin,
      ),
    [isSchoolAdmin, isSuperAdmin, subjectAccessList, subjectsByTeacher],
  );

  return (
    <Box>
      <Grid default="max-content auto max-content max-content">
        <Input
          value={searchText}
          onChange={(e) => handleSearch(e)}
          placeholder="Search subject"
          width="300px"
        />
        {/* <Select placeholder="Select arm" /> */}
        <Box />
        {modiSubjectList.length > 0 && (
          <Box>
            <Button pale alignRight onClick={() => setOpenBulkModal(!openBulkModal)}>
              <Text>Bulk upload question</Text>
            </Button>
          </Box>
        )}
        {modiSubjectList.length > 0 && (
          <Box>
            <Button onClick={() => setCreateQuestion(!createQuestion)} alignRight>
              <Text>Add question</Text>
            </Button>
          </Box>
        )}
      </Grid>

      <Box margin="30px 0">
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : modiSubjectList.length ? (
          <Grid default="1fr 1fr 1fr 1fr">
            {modiSubjectList.map((subject) => {
              return (
                <SubjectBox key={subject.id}>
                  <Box
                    onClick={() => handleRedirect(subject)}
                    pad="20px 20px 10px"
                    background="#FFF"
                  >
                    <Text block size={'14px'} color={Theme.PrimaryFontColor}>
                      {capitalizeWords(subject.subject_name)}
                    </Text>
                    <Spacer />
                    {/* <Text color={Theme.PrimaryGrey}> 200 approved questions </Text> */}
                  </Box>
                  <Box
                    pad="20px"
                    style={{
                      borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                    }}
                  >
                    <Text block uppercase size="10px">
                      Levels
                    </Text>
                    <Spacer />
                    {subject?.class_levels?.map((level) => (
                      <Tag
                        key={level.class_level_id}
                        solid
                        spaceRight
                        // height={20}
                        color={Theme.PrimaryFade}
                        onClick={() => {
                          redirectLevel(level.class_level_id, subject);
                        }}
                        style={{ marginBottom: '10px', borderRadius: Theme.PrimaryRadius }}
                      >
                        <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                          {level.short_name}
                        </Text>
                      </Tag>
                    ))}
                  </Box>
                </SubjectBox>
              );
            })}
          </Grid>
        ) : (
          <>
            <Box align="center">
              <CustomEmptyState
                image={Empty_Exam}
                title="No Subjects"
                info={
                  subjectsByTeacher.length
                    ? `No subjects found with the name "${searchText}"`
                    : 'There’s currently no subject assigned to you or there are no subjects in the system. Please contact your school admin.'
                }
              />
            </Box>
          </>
        )}
      </Box>

      <CreateQuestion
        open={createQuestion}
        subjects={modiSubjectList}
        close={() => setCreateQuestion(!createQuestion)}
        subjectAccessList={subjectAccessList}
        isAdmin={isSuperAdmin || isSchoolAdmin}
      />

      <QuestionBulkUpload
        open={openBulkModal}
        subjects={modiSubjectList}
        onClose={() => setOpenBulkModal(!openBulkModal)}
        subjectAccessList={subjectAccessList}
        isAdmin={isSuperAdmin || isSchoolAdmin}
      />
    </Box>
  );
};

export default QuestionBank;
