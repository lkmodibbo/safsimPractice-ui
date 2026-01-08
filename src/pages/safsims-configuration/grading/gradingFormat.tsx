import {
  Box,
  Button,
  CardSelector,
  Grid,
  Input,
  Loader,
  Notify,
  PageTitle,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import { EvaluationDto } from 'generated';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { v4 as uuidv4 } from 'uuid';
import useEvaluation from '../gradingEvaluation/hooks/useEvaluation';
import useGrading from './hooks/useGrading';
import GradeInfo from './modal/components/gradeInfo';
import GradingTemplateModal from './modal/gradingTemplateModal';

export interface IData {
  id: string;
  startRange: number;
  teacherComment: string;
  principalComment: string;
  letterGrade: string;
  remark: string;
  color: string;
  endRange?: number;
  evaluationItem?: any;
}

const defaultState: IData[] = [
  {
    id: uuidv4(),
    startRange: 0,
    teacherComment: '',
    principalComment: '',
    letterGrade: '',
    remark: '',
    color: '',
  },
];
const GradingFormat = () => {
  const [grades, setGrades] = useState<IData[] | any>(defaultState);
  const [groupName, setGroupName] = useState<string>('');
  const [groupId, setGroupId] = useState(uuidv4());
  const [showLess, setShowLess] = useState<boolean>(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<EvaluationDto[]>([]);
  const { fetchAllEvaluation, evaluationList } = useEvaluation();
  const { isOpen, onClose: onTemplateClose, onOpen } = useDisclosure();
  const {
    buttonLoading,
    createGradingFormat,
    editGradingFormat,
    getSingleGroup,
    editData,
    loading,
  } = useGrading();
  const { schoolInfo } = useSchoolInfoGet();
  const isGradeEvaluation = schoolInfo?.basic_school_information_dto?.uses_grading_evaluation;
  const navigate = useNavigate();
  const { gradeGroupId } = useParams();

  const inputWidth = useBreakpointValue({ base: '100%', md: '350px', lg: '350px' });

  const returnMinGrade = () => {
    const len = grades.length;
    if (len > 0) {
      const min = grades.sort(
        (a, b) => parseInt(`${b.endRange || 0}`) - parseInt(`${a.endRange || 0}`),
      );
      return parseInt(`${min[0].endRange || 0}`);
    } else {
      return 0;
    }
  };

  const checkMaxScore = () => {
    const max = grades.find(({ endRange }) => parseInt(`${endRange || 0}`) === 100);
    if (!max) return false;
    else return true;
  };

  const addNew = () => {
    const newItem = {
      id: uuidv4(),
      startRange: returnMinGrade(),
      teacherComment: '',
      principalComment: '',
      letterGrade: '',
      remark: '',
      color: '',
    };
    if (grades.length > 0) {
      const item = grades[grades.length - 1];

      if (!item.letterGrade)
        Notify('Please specify a valid letter for this grade.', { status: 'error' });
      else if (!item.endRange) Notify('Please specify a valid end range.', { status: 'error' });
      else if (!item.remark)
        Notify('Please specify a valid remark for this grade. Eg: Excellent.', {
          status: 'error',
        });
      else if (parseInt(`${returnMinGrade()}`) === 100)
        Notify('You have reached the max grade of 100.', { status: 'error' });
      else if (checkMaxScore())
        Notify('You have reached the maximum of 100 score for a grade.', { status: 'error' });
      else {
        const newArr = [...grades, newItem];
        setGrades(newArr);
      }
    } else {
      const newArr = [...grades, newItem];
      setGrades(newArr);
    }
  };

  const submitGrade = (grade) => {
    const newArr = grades.filter(({ id }) => id !== grade.id);
    setGrades([...newArr, grade]);
  };

  const removeGrade = (grade_id) => {
    if (grades.length > 1) {
      const newGrades = grades.filter(({ id }) => id !== grade_id);
      const last = newGrades.reduce((prev, current) =>
        // @ts-ignore
        prev.startRange > current.startRange ? prev.id : current.id,
      );
      // @ts-ignore
      setGrades(newGrades);
    }
  };

  const checkIfComplete = () => {
    let status = true;
    grades.map((grade) => {
      if (!grade.endRange || !grade.letterGrade || !grade.remark) {
        status = false;
      }
    });
    if (!groupName) status = false;
    return status;
  };

  const onClose = () => {
    navigate('/performance-config');
  };

  const createGradeFormat = () => {
    if (!groupName)
      Notify('Please enter a valid name for this grading format.', { status: 'error' });
    else if (!checkIfComplete())
      Notify('Please fill all required fields on your grades e.g range, grade, remark.', {
        status: 'error',
      });
    else if (!checkMaxScore())
      Notify('You must have a final end range of 100 in your last grade.', { status: 'error' });
    else {
      const data = grades.map((grade) => {
        return {
          id: grade.id,
          letter_grade: grade.letterGrade.toUpperCase(),
          end_range: grade.endRange,
          evaluation_item_uuids: grade.evaluationItem
            ? grade.evaluationItem.map((item) => item.eval_Item.id)
            : [],
          start_range: grade.startRange,
          teacher_auto_comment: grade.teacherComment,
          principal_auto_comment: grade.principalComment,
          remark: grade.remark,
          color: grade.color,
        };
      });

      const evaluation_uuids = [
        ...new Set(
          grades
            .map((grade) =>
              grade?.evaluationItem ? grade.evaluationItem.map((item) => item.id) : [],
            )
            .flat(),
        ),
      ];

      const newGroup = {
        group_name: groupName,
        grades: data,
        id: groupId,
        evaluation_uuids,
      };

      if (gradeGroupId) {
        editGradingFormat(newGroup, onClose);
      } else {
        createGradingFormat(newGroup, onClose);
      }
    }
  };

  const removeSelectedEvaluation = (id) => {
    const filtered = selectedEvaluation.filter((item: EvaluationDto) => item.id !== id);
    setSelectedEvaluation(filtered);
  };

  useEffect(() => {
    const updatedGrades = grades.map((grade) => {
      const filteredEvaluationItems = grade.evaluationItem
        ? grade.evaluationItem.filter((item) =>
            selectedEvaluation.some((selected) => selected?.id === item.id),
          )
        : [];

      return {
        ...grade,
        evaluationItem: filteredEvaluationItems,
      };
    });

    setGrades(updatedGrades);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEvaluation]);

  useEffect(() => {
    fetchAllEvaluation();
  }, [fetchAllEvaluation]);

  useEffect(() => {
    if (gradeGroupId) {
      getSingleGroup(gradeGroupId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeGroupId]);

  useEffect(() => {
    if (editData) {
      const evaluations = editData.evaluations;
      setGroupName(editData.group_name ?? '');
      setGroupId(editData.id);

      const obj = editData?.grades
        ? editData.grades.map((grade) => {
            return {
              id: grade.id,
              letterGrade: grade.letter_grade,
              endRange: grade.end_range,
              startRange: grade.start_range,
              teacherComment: grade.teacher_auto_comment,
              principalComment: grade.principal_auto_comment,
              remark: grade.remark,
              color: grade.color,

              evaluationItem:
                grade.evaluation_items &&
                grade.evaluation_items.map((item, index) => {
                  return {
                    title: evaluations?.find((evaluation) => evaluation.id === item.evaluation_id)
                      ?.title,
                    id: evaluations?.find((evaluation) => evaluation.id === item.evaluation_id)?.id,
                    eval_Item: grade.evaluation_items && grade.evaluation_items[index],
                  };
                }),
            };
          })
        : defaultState;
      const savedSelection = (evaluationList || []).filter(
        (item) => evaluations && evaluations.some((item2) => item.id === item2.id),
      );
      setGrades(obj);
      setSelectedEvaluation(savedSelection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editData]);

  if (gradeGroupId && loading)
    return (
      <Box>
        <Loader section color={Theme.PrimaryColor} />
      </Box>
    );

  return (
    <Box pad="10px 20px">
      <PageTitle>
        <Text size={Theme.H6}> {gradeGroupId ? 'Edit' : 'Create'} grading format</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/performance-config`, text: 'grading' }]}
        last={`${gradeGroupId ? 'Edit' : 'Create'} grading format`}
      />

      <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }} pad="20px 0">
        <Grid default="auto max-content">
          <Box>
            <Text bold size={Theme.H6} style={{ fontWeight: '500' }}>
              {gradeGroupId ? 'Edit' : 'Create'} grading format
            </Text>
            <Spacer space={3} />
            <Text>Explanation on what subject grouping does</Text>
          </Box>
          <Box>
            <Button onClick={onOpen} color={Theme.PrimaryYellow} fontColor={Theme.PrimaryFontColor}>
              Use Template
            </Button>
          </Box>
        </Grid>
      </Box>
      <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }} pad="20px 0">
        <Grid default="max-content" gap="5px">
          <Box>
            <Text bold uppercase size="0.75rem" style={{ fontWeight: '500' }}>
              Format name
            </Text>
            <Spacer space={5} />
            <Text>The name this assessment group will carry</Text>
          </Box>
          <Input
            required
            placeholder="Enter format name"
            width={inputWidth}
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
        </Grid>
      </Box>
      {isGradeEvaluation && (
        <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }} pad="20px 0">
          <Grid default="auto max-content">
            <Box>
              <Text bold size="0.8rem" style={{ fontWeight: '600' }}>
                Grade Evaluation
              </Text>
              <Spacer space={5} />
              <Text>Select a grade evaluation to use on this grade format</Text>
            </Box>
            <Box>
              <Button
                onClick={() => setShowLess(!showLess)}
                pale
                color="rgba(0, 0, 0, 0)"
                fontColor={Theme.PrimaryFontColor}
              >
                Show {showLess ? 'more' : 'less'}
              </Button>
            </Box>
          </Grid>
          {!showLess ? (
            <Box pad="20px 0">
              {!evaluationList?.length ? (
                <Box align="center">
                  <Text>No grade evaluation configured</Text>
                </Box>
              ) : (
                <Grid default="1fr 1fr 1fr 1fr">
                  {evaluationList?.map((item, index) => (
                    <CardSelector
                      key={index}
                      name="select"
                      value="1"
                      view="label"
                      label={
                        <Text size={Theme.H6} style={{ fontWeight: '500' }}>
                          {item.title}
                        </Text>
                      }
                      type="checkbox"
                      description={
                        <Text style={{ display: 'block' }}>
                          <span style={{ color: Theme.PrimaryGrey }}>Abbreviation:</span>{' '}
                          {item.abbreviation}
                        </Text>
                      }
                      checked={selectedEvaluation.some(
                        (evaluationItem) => evaluationItem?.id === item.id,
                      )}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedEvaluation([...selectedEvaluation, item]);
                        } else {
                          removeSelectedEvaluation(item.id);
                        }
                      }}
                    />
                  ))}
                </Grid>
              )}
            </Box>
          ) : null}
        </Box>
      )}
      <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }} pad="20px 0">
        <Grid default="auto max-content">
          <Box>
            <Text bold size="0.8rem" style={{ fontWeight: '600' }}>
              Grade Information
            </Text>
            <Spacer space={5} />
            <Text>Fill the fields below to create a grade format</Text>
          </Box>
        </Grid>

        {grades &&
          grades
            ?.sort((a, b) => a.startRange - b.startRange)
            .map((grade, index) => {
              return (
                <GradeInfo
                  key={`${index}-${grade?.letterGrade}`}
                  submitGrade={submitGrade}
                  removeGrade={removeGrade}
                  grades={grades}
                  grade={{ ...grade }}
                  selectedEvaluation={selectedEvaluation}
                  editId={gradeGroupId}
                />
              );
            })}

        <Spacer space={50} />
        {!checkMaxScore() && (
          <Button color={Theme.PrimaryFontColor} onClick={addNew}>
            Add another
          </Button>
        )}
      </Box>
      <Box pad="20px" align="right">
        <Button
          color={Theme.PrimaryGrey}
          fontColor={Theme.PrimaryGrey}
          onClick={onClose}
          pale
          spaceRight
        >
          Cancel & go back
        </Button>
        <Button disabled={!checkMaxScore()} onClick={createGradeFormat} progress={buttonLoading}>
          {gradeGroupId ? 'Save changes' : 'Create'}
        </Button>
      </Box>
      <GradingTemplateModal
        isOpen={isOpen}
        onClose={onTemplateClose}
        handleSave={(groupName, data) => {
          setGroupName(groupName);
          setGrades([...data]);
        }}
      />
    </Box>
  );
};

export default GradingFormat;
