import {
  Avatar,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Loader,
  ProgressBar,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import Empty_Paper from 'assets/emtyp_result.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import useExamsByClassLevelsFetch from 'general-hooks/useFetchExamsByClassLevelID';
import { StudentLiteDto } from 'generated';
import moment from 'moment';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import {
  selectCurrentStaffClassLevelView,
  selectCurrentStaffClassView,
} from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { nameOrder } from 'utils/utils';
import useStudentCbtResultGet from '../hooks/results/useStudentCbtResultGet';
import StudentResultModal from '../modals/studentResultSheet';
import usePaperResults from './../hooks/results/useFetchResults';
import { SubjectClassLevelDto } from './questionBank';

const column = [
  {
    title: 'SN',
    key: 'sn',
  },
  {
    title: 'Student',
    key: 'student',
  },
  {
    title: 'Duration (hh:mm:ss)',
    key: 'duration',
  },
  {
    title: 'Score',
    key: 'score',
  },
  {
    title: '',
    key: 'action',
  },
];

const CBTResults = () => {
  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const isAdmin = isSuperAdmin || isSchoolAdmin;

  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>(null);
  const [selectedExam, setSelectExam] = useState<SelectOptionType>(null);
  const [selectedPapers, setSelectedPapers] = useState<SelectOptionType>(null);
  const [papers, setExamPapers] = useState<SelectOptionType[]>([]);
  const [resultModal, setResultModal] = useState<boolean>(false);

  const { classLevels } = useClassLevelsFetch();

  const { exams, setExams } = useExamsByClassLevelsFetch({
    classLevelId: selectedLevel?.value,
  });

  const { loadingResults, results, page, setOffset, setLimit, totalElements, limit, pageOptions } =
    usePaperResults({
      paperId: selectedPapers?.value,
    });

  const [activeStudent, setActiveStudent] = useState<StudentLiteDto | undefined>(undefined);

  const { isOpen, onClose, onOpen } = useDisclosure();
  const { loading, studentCbtResult, setStudentCbtResult } = useStudentCbtResultGet({
    paperId: selectedPapers?.value,
    studentId: activeStudent?.id,
  });

  const onCloseResult = () => {
    setStudentCbtResult(undefined);
    setActiveStudent(undefined);
    onClose();
  };

  const handleExamSelection = (val: SelectOptionType) => {
    setExamPapers([]);
    setSelectedPapers(null);
    setSelectExam(val);
    const filtererdPapers = exams
      .filter((exam) => {
        return exam.id === val?.value;
      })[0]
      .papers?.map((paper) => {
        return {
          label: paper.name,
          value: paper.id,
        };
      });

    // @ts-ignore
    setExamPapers(filtererdPapers);
  };

  const handelClassLevel = (val: SelectOptionType) => {
    setExams([]);
    setExamPapers([]);
    setSelectedPapers(null);
    setSelectExam(null);
    setSelectedLevel(val);
  };

  // ######   S T A R T  :   S U B J E C T   T E A C H E R   L O G I C
  const staffVisibleClassLevels = useSelector(selectCurrentStaffClassLevelView);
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
    const list = classLevels
      ?.filter(
        (x) =>
          (staffVisibleClassLevels?.find((y) => y?.class_level === x?.id)?.class_level
            ? true
            : false) || isAdmin,
      )
      .map((level) => ({ label: level?.short_name ?? '', value: level?.id }));

    if (!isAdmin && list?.length > 0) {
      setSelectedLevel(list[0]);
    }

    return list;
  }, [classLevels, isAdmin, staffVisibleClassLevels]);

  const modiExamList = useMemo(() => {
    const list = exams
      ?.filter((e: any) => e?.class_level?.class_level_id === selectedLevel?.value)
      .map((exam) => ({
        label: exam.name ?? '',
        value: exam.id,
        extra: exam,
      }));

    if (list?.length > 0) {
      setSelectExam(list[0]);
    }
    return list;
  }, [exams, selectedLevel?.value]);

  const modiPapersList = useMemo(() => {
    const list = exams
      ?.find((e) => e?.id === selectedExam?.value)
      ?.papers?.filter(
        (paper) =>
          (subjectAccessList
            ?.find((s) => s?.subject_id === paper?.subject?.id)
            ?.classLevelList?.find((cl) => cl?.classLevelId === selectedLevel?.value)
            ? true
            : false) || isAdmin,
      )
      ?.map((p) => ({
        label: p?.name ?? '',
        value: p?.id,
      }));

    if (list && list?.length > 0) {
      setSelectedPapers(list[0]);
    }

    return list;
  }, [exams, isAdmin, selectedExam?.value, selectedLevel?.value, subjectAccessList]);

  return (
    <Box>
      <Grid default="max-content max-content max-content">
        <Select
          placeholder="Select class level"
          value={selectedLevel}
          options={modiLeveList}
          onChange={(val: SelectOptionType) => handelClassLevel(val)}
        />
        <Select
          placeholder="Select exam"
          disable={!modiExamList?.length}
          width={250}
          value={selectedExam}
          options={modiExamList}
          onChange={(val: SelectOptionType) => handleExamSelection(val)}
        />
        <Select
          placeholder="Select paper"
          options={modiPapersList}
          disable={!modiPapersList?.length}
          value={selectedPapers}
          onChange={(val: SelectOptionType) => setSelectedPapers(val)}
        />
      </Grid>

      {loadingResults ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box margin="40px 0 0">
          {results?.length && selectedExam?.value && selectedPapers?.value ? (
            <>
              <Table naked hasShadow striped>
                <table>
                  <thead>
                    <tr>
                      {column &&
                        column.map((elem, index) => {
                          return (
                            <th scope="row" key={elem.key ? elem.key : index}>
                              {elem.title}
                            </th>
                          );
                        })}
                    </tr>
                  </thead>
                  <tbody>
                    {results?.map((elem, index) => {
                      const duration = moment
                        .utc((elem.result?.time_taken_mins || 1) * 60 * 1000)
                        .format('HH:mm:ss');
                      const studentName = nameOrder({ data: elem?.student });
                      return (
                        <tr key={index}>
                          <td data-label={index + 1}>
                            <Text>{index + 1}</Text>
                          </td>
                          <td data-label={studentName}>
                            <Box display="flex" style={{ alignItems: 'center' }}>
                              <Avatar round size="30px" src={''} name={studentName} />
                              <Box margin="0 0 0 10px">
                                <Text block size="14px">
                                  {studentName}
                                </Text>{' '}
                                <Text color={Theme.PrimaryGrey}>{elem.student?.student_id}</Text>{' '}
                              </Box>
                            </Box>
                          </td>
                          <td>
                            <Text>{duration}</Text>
                          </td>
                          <td>
                            <Box display="flex" style={{ alignItems: 'center' }}>
                              <ProgressBar
                                height="5px"
                                value={Math.floor(
                                  // @ts-ignore
                                  (elem.result?.score / elem.paper?.number_of_questions) * 100,
                                )}
                                color={Theme.PrimaryGreen}
                                style={{ height: '5px', marginRight: '10px' }}
                              />{' '}
                              <Text>
                                {' '}
                                {`${elem.result?.score}/${elem.paper?.number_of_questions}`}
                              </Text>{' '}
                            </Box>
                          </td>
                          <td>
                            <Box width="100%" align="right">
                              <Button
                                height={38}
                                color={Theme.PrimaryFontColor}
                                onClick={() => {
                                  setActiveStudent(elem.student);
                                  onOpen();
                                }}
                                progress={loading && elem.student?.id === activeStudent?.id}
                              >
                                <Text>View result</Text>
                              </Button>
                            </Box>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Table>
              <Box pad="20px" margin="40px 0 0 0">
                <FlexiPagination
                  pageCounts={pageOptions}
                  itemsDisplayed
                  total={totalElements}
                  pageSize={limit}
                  onChange={(page) => setOffset(page - 1)}
                  changePageSize={({ value }) => setLimit(value)}
                  current={page}
                />
              </Box>
            </>
          ) : (
            <Box>
              <CustomEmptyState
                image={Empty_Paper}
                title="No Results Available"
                info="Please select Class Level -> Exam -> Paper to see the results for a paper"
              />
            </Box>
          )}
        </Box>
      )}

      <StudentResultModal
        open={isOpen}
        close={onCloseResult}
        studentCbtResult={studentCbtResult}
        loading={loading}
      />
    </Box>
  );
};

export default CBTResults;
