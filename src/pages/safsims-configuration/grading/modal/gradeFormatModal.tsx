import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  MultiTooltip,
  MultiTooltiptext,
  Notify,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { Fragment, useEffect, useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { v4 as uuidv4 } from 'uuid';
import GradeForm from './components/gradeForm';
import GradingTemplateModal from './gradingTemplateModal';

const SectionArea = styled.div`
  margin-top: 10px;
  width: 100%;
  border-radius: 10px;
  border: 2px dashed ${Theme.PrimaryColor};
  padding: ${(props) => props.pad};
  background: ${lighten(0.5, Theme.PrimaryColor)};
`;

interface IData {
  id: string;
  startRange: number;
  teacherComment: string;
  principalComment: string;
  letterGrade: string;
  remark: string;
  color: string;
  endRange?: number;
}

const GradeFormatModal = ({
  open,
  onClose,
  isEdit,
  setIsEdit,
  format,
  addFormat,
  editFormat,
  loading,
}) => {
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
  const [grades, setGrades] = useState(defaultState);
  const [groupName, setGroupName] = useState('');
  const [preview, setPreview] = useState(false);
  const [latest, setLatest] = useState(grades[grades.length - 1].id);
  const [groupId, setGroupId] = useState(uuidv4());

  useEffect(() => {
    if (format) {
      const obj = format?.grades
        ? format.grades.map((grade) => ({
            id: grade.id,
            letterGrade: grade.letter_grade,
            endRange: grade.end_range,
            startRange: grade.start_range,
            teacherComment: grade.teacher_auto_comment,
            principalComment: grade.principal_auto_comment,
            remark: grade.remark,
            color: grade.color,
          }))
        : defaultState;
      setGrades(obj);
      setGroupName(format.group_name);
      setGroupId(format.id);
      const last = obj.reduce((prev, current) =>
        prev.startRange > current.startRange ? prev.id : current.id,
      );
      setLatest(last);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format]);

  const reset = () => {
    setGrades(defaultState);
    setGroupName('');
    setPreview(false);
    setIsEdit(false);
  };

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
      if (!item.endRange)
        Notify('Please specify a valid end range.', {
          position: 'top-right',
          status: 'error',
        });
      else if (!item.remark)
        Notify('Please specify a valid remark for this grade. Eg: Excellent.', {
          position: 'top-right',
          status: 'error',
        });
      else if (!item.letterGrade)
        Notify('Please specify a valid letter for this grade.', {
          position: 'top-right',
          status: 'error',
        });
      else if (parseInt(`${returnMinGrade()}`) === 100)
        Notify('You have reached the max grade of 100.', {
          position: 'top-right',
          status: 'error',
        });
      else if (checkMaxScore())
        Notify('You have reached the maximum of 100 score for a grade.', {
          position: 'top-right',
          status: 'error',
        });
      else {
        const newArr = [...grades, newItem];
        setLatest(newItem.id);
        setGrades(newArr);
      }
    } else {
      const newArr = [...grades, newItem];
      setLatest(newItem.id);
      setGrades(newArr);
    }
  };

  const { CheckIfFromOnboarding } = useOnboarding();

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
      setLatest(last);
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

  const createGradeFormat = () => {
    if (!groupName)
      Notify('Please enter a valid name for this grading format.', {
        position: 'top-right',
        status: 'error',
      });
    else if (!checkIfComplete())
      Notify('Please fill all required fields on your grades.', {
        position: 'top-right',
        status: 'error',
      });
    else if (!checkMaxScore())
      Notify('You must have a final end range of 100 in your last grade.', {
        position: 'top-right',
        status: 'error',
      });
    else {
      const data = grades.map((grade) => {
        return {
          id: grade.id,
          letter_grade: grade.letterGrade.toUpperCase(),
          end_range: grade.endRange,
          start_range: grade.startRange,
          teacher_auto_comment: grade.teacherComment,
          principal_auto_comment: grade.principalComment,
          remark: grade.remark,
          color: grade.color,
        };
      });
      const newGroup = { group_name: groupName, grades: data, id: groupId };
      if (isEdit) {
        editFormat(newGroup, () => {
          reset();
          onClose();
        });
      } else {
        addFormat(
          {
            ...newGroup,
            id: uuidv4(),
            onboardingCallback: () => CheckIfFromOnboarding('GRADING'),
          },
          reset,
        );
      }
    }
  };

  const { isOpen, onClose: onTemplateClose, onOpen } = useDisclosure();

  const width = useBreakpointValue({ base: '90%', md: '70vw', lg: '50vw' });
  const padding = useBreakpointValue({ base: '10px', md: '30px', lg: '30px' });
  const inputWidth = useBreakpointValue({ base: '100%', md: '400px', lg: '400px' });

  return (
    <>
      <Modal
        open={open}
        onClose={() => {
          reset();
          onClose();
        }}
        center={false}
      >
        <ModalBody width={width}>
          <ModalClose
            onClick={() => {
              reset();
              onClose();
            }}
            style={{ marginTop: '10px' }}
          >
            &times;
          </ModalClose>
          <Box pad={padding}>
            <Box pad="10px 5px 15px">
              <Text bold size="18px">
                Add Grading Format
              </Text>
            </Box>
            {!preview ? (
              <Box margin="20px 0 0 0">
                <MultiTooltip>
                  <Button
                    onClick={onOpen}
                    color={Theme.PrimaryYellow}
                    fontColor={Theme.PrimaryFontColor}
                  >
                    Use Template
                  </Button>
                  <MultiTooltiptext rightEnd>
                    <Text>Select from our already define templates to make things faster</Text>
                  </MultiTooltiptext>
                </MultiTooltip>
              </Box>
            ) : null}

            {!preview ? (
              <>
                <Box margin="50px 0">
                  <Input
                    required
                    placeholder="Enter name"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    label="Name"
                    width={inputWidth}
                  />
                </Box>
                <Text block bold size="14px">
                  {' '}
                  Grade Information{' '}
                </Text>
                <Text size="10px">Fill the fields below to create a grade format</Text>

                {grades
                  .sort((a, b) => a.startRange - b.startRange)
                  .map((grade, index) => (
                    <GradeForm
                      grade={grade}
                      grades={grades}
                      key={grade.id}
                      removeGrade={removeGrade}
                      submitGrade={submitGrade}
                      latest={latest}
                      isEdit={isEdit}
                    />
                  ))}

                {!checkMaxScore() && (
                  <Button
                    onClick={addNew}
                    color={Theme.PrimaryFontColor}
                    fontColor="#fff"
                    height={30}
                    style={{ marginTop: '20px' }}
                  >
                    <Text size="12px">Add Next Grade</Text>
                  </Button>
                )}
              </>
            ) : (
              <Box>
                <div style={{ margin: '40px 0 20px' }}>
                  <Text>Name</Text>
                  <Text size="16px" bold block color={Theme.PrimaryColor}>
                    {' '}
                    {groupName}{' '}
                  </Text>
                </div>
                <div style={{ margin: '40px 0 20px' }}>
                  <Text>Grade Information</Text>

                  <Media query="(max-width: 480px)">
                    {(matches) => {
                      return matches ? (
                        <>
                          {grades.map((grade) => (
                            <Box
                              key={grade.id}
                              round
                              margin="10px 0"
                              style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                            >
                              <Box
                                pad="10px"
                                style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                              >
                                <Grid sm="auto max-content">
                                  <Box>
                                    <Text block uppercase size={Theme.Small}>
                                      Range
                                    </Text>
                                    <Text size={Theme.Paragraph} style={{ fontWeight: '600' }}>
                                      {grade.startRange} - {grade.endRange}
                                    </Text>
                                  </Box>
                                  <Box display="flex" style={{ alignItems: 'center' }}>
                                    <Text>{grade.remark}</Text>
                                    <Box
                                      width="35px"
                                      height="35px"
                                      display="flex"
                                      margin="0 0 0 10px"
                                      style={{
                                        border: `1px solid ${grade.color || Theme.PrimaryGreen}`,
                                        borderRadius: '100px',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                      }}
                                    >
                                      <Text bold color={grade.color || Theme.PrimaryGreen}>
                                        {grade.letterGrade}
                                      </Text>
                                    </Box>
                                  </Box>
                                </Grid>
                              </Box>
                              <Box pad="10px">
                                <Box
                                  pad="0 0 10px"
                                  style={{ borderBottom: `1px dashed ${Theme.PrimaryBorderColor}` }}
                                >
                                  <Text
                                    block
                                    uppercase
                                    size={Theme.Small}
                                    color={Theme.PrimaryGrey}
                                  >
                                    Teacher Comment
                                  </Text>
                                  <Text size={Theme.Paragraph} style={{ fontWeight: '500' }}>
                                    {grade.teacherComment}
                                  </Text>
                                </Box>
                                <Box margin="10px 0 0">
                                  <Text
                                    block
                                    uppercase
                                    size={Theme.Small}
                                    color={Theme.PrimaryGrey}
                                  >
                                    Principal Comment
                                  </Text>
                                  <Text size={Theme.Paragraph} style={{ fontWeight: '500' }}>
                                    {grade.principalComment}
                                  </Text>
                                </Box>
                              </Box>
                            </Box>
                          ))}
                        </>
                      ) : (
                        <Table striped cellPad="12px 15px">
                          <table>
                            <thead>
                              <tr>
                                <th>Score Range</th>
                                <th>Grade</th>
                                <th>Remark</th>
                                <th>Teacher’s Comment</th>
                                <th>Principal’s Comment</th>
                              </tr>
                            </thead>
                            <tbody>
                              {grades.map((grade) => (
                                <tr key={grade.id}>
                                  <td>
                                    {grade.startRange} - {grade.endRange}
                                  </td>
                                  <td>{grade.letterGrade}</td>
                                  <td>{grade.remark}</td>
                                  <td>{grade.teacherComment}</td>
                                  <td>{grade.principalComment}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </Table>
                      );
                    }}
                  </Media>
                </div>
              </Box>
            )}
          </Box>

          <ModalFooter>
            <Box pad={padding} align="right">
              {preview ? (
                <>
                  <Button
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    onClick={() => setPreview(!preview)}
                    pale
                    spaceRight
                  >
                    Back
                  </Button>
                  <Button progress={loading} onClick={() => createGradeFormat()}>
                    Save
                  </Button>
                </>
              ) : (
                <Fragment>
                  <Button
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    onClick={onClose}
                    pale
                    spaceRight
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={!checkMaxScore() || !checkIfComplete()}
                    onClick={() => setPreview(!preview)}
                  >
                    Preview
                  </Button>
                </Fragment>
              )}
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>

      <GradingTemplateModal
        isOpen={isOpen}
        onClose={onTemplateClose}
        handleSave={(groupName, data) => {
          setGroupName(groupName);
          setGrades(data);
        }}
      />
    </>
  );
};

export default GradeFormatModal;
