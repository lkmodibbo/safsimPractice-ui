import {
  Avatar,
  Box,
  Button,
  EmptyState,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useSubjectsByTeacherFetch from 'general-hooks/useSubjectsByTeacherFetch';
import parse from 'html-react-parser';
import moment from 'moment';
import useQuestionsGet from 'pages/cbt/hooks/questions/useQuestionsGet';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffClassView } from 'redux/users/selectors';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import { getUrlParam, nameOrder } from 'utils/utils';
import QuestionBulkUpload from '../../modals/bulkUploadQuestion';
import CreateQuestion from '../../modals/createQuestion';
import { SubjectClassLevelDto } from '../questionBank';

const QuestionCell = styled(Box)`
  background-color: #fff;
  border-radius: ${Theme.PrimaryRadius};
  box-sizing: border-box;
  padding: 22px;
  cursor: pointer;
  border: 0.5px solid ${Theme.PrimaryBorderColor};
`;

const SubjectBank = () => {
  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);

  const isAdmin = isSuperAdmin || isSchoolAdmin;

  const [createQuestion, setCreateQuestion] = useState(false);
  const { id } = useParams();

  const { loading, subjectsByTeacher } = useSubjectsByTeacherFetch();
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>(null);
  const [openBulkModal, setOpenBulkModal] = useState<boolean>(false);

  const subject = useMemo(
    () => subjectsByTeacher.find((subject) => subject.id === id),
    [subjectsByTeacher, id],
  );

  const levelID = getUrlParam('level');

  const {
    loadingQuestions,
    questions,
    page,
    setOffset,
    setLimit,
    totalElements,
    limit,
    pageOptions,
    searchText,
    setSearchText,
    refetch,
    numberOfElements,
  } = useQuestionsGet({
    classLevelId: selectedLevel?.value || '',
    subjectId: subject?.id || '',
  });

  const history = useNavigate();

  const handleRedirect = (id: string) => {
    history(`/cbt/question/${id}`);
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

  const modiLeveList = useMemo(() => {
    if (isAdmin) {
      return subject?.class_levels?.map((level) => ({
        label: level.short_name,
        value: level.class_level_id,
      }));
    } else {
      return subjectAccessList
        ?.find((x) => x?.subject_id === id)
        ?.classLevelList?.map((item) => ({
          label: item?.classLevelName,
          value: item?.classLevelId,
        }));
    }
  }, [id, isAdmin, subject?.class_levels, subjectAccessList]);

  useEffect(() => {
    if (levelID && modiLeveList) {
      const level = modiLeveList?.find((item) => item?.value === levelID);
      if (level) {
        setSelectedLevel({ ...level });
      }
    }
  }, [levelID, modiLeveList]);

  useEffect(() => {
    if (!levelID && modiLeveList && modiLeveList?.length > 0) {
      setSelectedLevel(modiLeveList[0]);
    }
  }, [levelID, modiLeveList]);

  return (
    <Box pad="30px 36px">
      <BreadCrumbs
        links={[{ path: `/cbt`, text: 'CBT' }]}
        last={subject?.subject_name || 'Subject name'}
      />

      <Box margin="20px 0 0">
        <Grid default="max-content max-content auto max-content max-content" alginItems="center">
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by question name"
            width="340px"
          />
          <Select
            placeholder="Select class level"
            value={selectedLevel}
            options={modiLeveList}
            onChange={(val) => setSelectedLevel(val)}
          />
          <Box>
            <Tag round spaceRight>
              {`${totalElements} questions`}
            </Tag>
          </Box>
          <Button pale alignRight onClick={() => setOpenBulkModal(!openBulkModal)}>
            <Text>Bulk upload question</Text>
          </Button>
          <Button
            iconLeft={<i className="saf-add" />}
            onClick={() => setCreateQuestion(!createQuestion)}
          >
            <Text>Add question</Text>
          </Button>
        </Grid>

        {loading || loadingQuestions ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Box margin="30px 0">
            {questions.length ? (
              <>
                <Grid default="1fr 1fr">
                  {questions.map((question) => (
                    <QuestionCell key={question.id} onClick={() => handleRedirect(question.id!)}>
                      <Box>
                        <Text color={Theme.PrimaryGrey}>
                          <i className="saf-archive-1" /> topic name
                        </Text>
                      </Box>
                      <Box margin="20px 0">{parse(question.text || '')}</Box>
                      <Box display="flex" margin="60px 0 0 0" style={{ alignItems: 'center' }}>
                        <Avatar
                          src={question.created_by?.profile_pic}
                          name={nameOrder({ data: question?.created_by })}
                          margin="0 10px 0 0"
                          size="30px"
                          round
                        />
                        <Text>{nameOrder({ data: question?.created_by })}</Text>
                        <Text style={{ margin: '0 0 0 10px' }}>
                          {moment(question.date_modified).format('llll')}
                        </Text>
                      </Box>
                    </QuestionCell>
                  ))}
                </Grid>
                <FlexiPagination
                  pageCounts={pageOptions}
                  itemsDisplayed
                  total={totalElements}
                  pageSize={limit}
                  onChange={(page) => setOffset(page - 1)}
                  changePageSize={({ value }) => setLimit(value)}
                  current={page}
                />
              </>
            ) : (
              <EmptyState
                type="documents"
                title="There are currently no questions."
                action={
                  <Box align="center">
                    <Button
                      width={200}
                      onClick={() => setCreateQuestion(!createQuestion)}
                      spaceRight
                    >
                      Add Question
                    </Button>
                  </Box>
                }
              />
            )}
          </Box>
        )}
      </Box>

      {subject && (
        <CreateQuestion
          subjects={subjectsByTeacher}
          open={createQuestion}
          subject={subject}
          close={() => setCreateQuestion(!createQuestion)}
          level={selectedLevel}
          keepDefaults
          callback={refetch}
          isAdmin={isAdmin}
          subjectAccessList={subjectAccessList}
        />
      )}
      <QuestionBulkUpload
        subjects={subjectsByTeacher}
        level={selectedLevel}
        subject={subject}
        open={openBulkModal}
        onClose={() => setOpenBulkModal(!openBulkModal)}
        isAdmin={isAdmin}
        subjectAccessList={subjectAccessList}
      />
    </Box>
  );
};

export default SubjectBank;
