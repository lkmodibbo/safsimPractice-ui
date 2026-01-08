import {
  Box,
  Button,
  CardSelector,
  Datepicker,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Modal,
  ModalBody,
  Notify,
  Select,
  Spacer,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import Empty_Paper from 'assets/empty_paper.svg';
import { CustomEmptyState } from 'components/EmptyState';
import TimeInput from 'components/TimeInput';
import { Theme } from 'config/theme';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import { CreatePaperRequest, PaperDto, UpdatePaperRequest } from 'generated';
import parse from 'html-react-parser';
import moment from 'moment';
import { IOptionParam } from 'pages/cbt/hooks/questions/useQuestionCreate';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { useSelector } from 'react-redux';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffClassView } from 'redux/users/selectors';
import styled from 'styled-components';
import { FIX_ANY, SelectOptionType } from 'utils/types';
import { returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import useAddPaper from '../hooks/exam/useAddPaper';
import usePaperEdit from '../hooks/exam/usePaperEdit';
import useQuestionsGet from '../hooks/questions/useQuestionsGet';
import InstructionList from './components/instructionList';

const TimeSelect = styled.div`
  border-radius: ${Theme.PrimaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  display: flex;
  max-width: auto;
  ${Select} {
    border: none;
    outline: none;
    height: 38px;
    padding: 0 10px;
    border-radius: ${Theme.PrimaryRadius};
    font-size: 12px;
    background-color: #fff;
  }
  & i {
    border: none;
    border-radius: 0 ${Theme.PrimaryRadius} ${Theme.PrimaryRadius} 0;
    background-color: ${Theme.PrimaryFade};
    color: ${Theme.PrimaryFontColor};
    height: 38px;
    width: 38px;
  }
`;

type Props = {
  open: boolean;
  close: () => void;
  classLevelId: string;
  paper?: PaperDto;
  examId: string;
  examEndDate: FIX_ANY;
  addNewPaper: (paper: PaperDto) => void;
  updatePaper: (paper: PaperDto) => void;
};

const timeOption = [
  { label: '8:00', value: '08:00:00' },
  { label: '8:30', value: '08:30:00' },
  { label: '9:00', value: '09:00:00' },
  { label: '9:30', value: '09:30:00' },
  { label: '10:00', value: '10:00:00' },
  { label: '10:30', value: '10:30:00' },
  { label: '11:00', value: '11:00:00' },
  { label: '11:30', value: '11:30:00' },
  { label: '12:00', value: '12:00:00' },
  { label: '12:30', value: '12:30:00' },
  { label: '01:00', value: '01:00:00' },
  { label: '02:00', value: '02:00:00' },
  { label: '02:30', value: '02:30:00' },
  { label: '03:00', value: '03:00:00' },
];

const AddPaperModal = ({
  open,
  close,
  classLevelId,
  examId,
  addNewPaper,
  paper,
  updatePaper,
  examEndDate,
}: Props) => {
  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const isAdmin = isSuperAdmin || isSchoolAdmin;

  const { subjects } = useSubjectsByClassLevelsFetch({
    classLevelId,
  });

  const paperInstructions = paper?.instruction
    ? paper?.instruction?.data?.map((item) => {
        return {
          id: uuidv4(),
          text: item,
        };
      })
    : [{ id: uuidv4() }];
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>();
  const [instructions, setInstructions] = useState<IOptionParam[]>(
    paperInstructions || [{ id: uuidv4() }],
  );

  const {
    loadingQuestions,
    questions,
    page,
    setOffset,
    setLimit,
    totalElements,
    limit,
    pageOptions,
  } = useQuestionsGet({
    classLevelId,
    subjectId: selectedSubject?.value || '',
  });

  const { isAddingPaper, addPaper } = useAddPaper();
  const { isEditingPaper, editPaper } = usePaperEdit({
    examId,
  });

  const [name, setName] = useState('');
  const [dateData, setDateData] = useState<any>('');
  const [duration, setDuration] = useState('');
  const [startTime, setStartTime] = useState('');
  const [startTimeObj, setStartTimeObj] = useState(moment());
  const [timeValue, setTimeValue] = useState<SelectOptionType>();
  const [endTime, setEndTime] = useState('');
  const [rerender, setRerender] = useState(false);
  const [question_ids, setQuestionIds] = useState<string[]>([]);

  const reset = () => {
    setName('');
    setDateData('');
    setDuration('');
    setStartTime('');
    setEndTime('');
    setInstructions([{ id: uuidv4() }]);
    setQuestionIds([]);
    setTimeValue(null);
    setSelectedSubject(null);
  };

  const onClose = () => {
    reset();
    close();
  };

  const handleStartTime = useCallback(
    (time: moment.Moment, dur: string = duration) => {
      setStartTimeObj(time);
      setStartTime(time.format('HH:mm'));
      const end = moment(time).add(dur, 'minutes').format('h:mm A');
      setEndTime(end);
    },
    [duration],
  );

  useEffect(() => {
    if (paper) {
      setName(paper.name!);
      setDuration(`${paper.duration!}`);
      const subject = subjects.find((sub) => sub.id === paper.subject!.id!);
      setSelectedSubject({
        label: subject?.subject_name || '',
        value: subject?.id,
      });
      // @ts-ignore
      setInstructions(paperInstructions);
      setQuestionIds(paper.questions!.map((x) => x.id!));
      const start = (paper.start_time as string).split(':');
      const startTimeMoment = moment(paper.start_date)
        .hour(parseInt(start[0]))
        .minute(parseInt(start[1]));
      handleStartTime(startTimeMoment, `${paper.duration!}`);
      setDateData([startTimeMoment.toDate(), moment(paper.end_date).toDate()]);
      setTimeValue(timeOption.find((t) => t.value === paper.start_time));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper]);

  const handleQuestionSelection = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      question_ids.push(id);
      setQuestionIds(question_ids);
      setRerender(!rerender);
    } else {
      const removeId = question_ids.filter((item) => item !== id);
      setQuestionIds(removeId);
      setRerender(!rerender);
    }
  };

  const handleSubmit = () => {
    const data = instructions.map((item) => item.text);

    if (data.some((item) => item === undefined)) {
      Notify('Please add list of instructions', { status: 'error' });
      return;
    }
    const createPaperRequest: CreatePaperRequest = {
      start_date: dateData[0],
      end_date: dateData[1],
      duration: parseInt(duration),
      name,
      question_ids,
      instruction: {
        data,
      },
      // @ts-ignore
      start_time: `${startTime}`,
      subject_id: selectedSubject?.value,
    };
    if (paper) {
      const request: UpdatePaperRequest = {
        ...createPaperRequest,
        id: paper.id,
      };
      editPaper({
        request,
        callback: (paper: PaperDto) => {
          updatePaper(paper);
          onClose();
        },
      });
    } else {
      addPaper({
        createPaperRequest,
        examId,
        callback: (paper: PaperDto) => {
          addNewPaper(paper);
          onClose();
        },
      });
    }
  };

  const deleteInstruction = (id: string) => {
    setInstructions(instructions.filter((option) => option.id !== id));
  };

  const addNewInstruction = () => {
    setInstructions([...instructions, { id: uuidv4() }]);
  };
  const editInstruction = (option) => {
    const newList = returnUpdatedList(option, instructions, 'id');
    setInstructions(newList);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(instructions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setInstructions(items);
  };

  // ######   S T A R T  :   S U B J E C T   T E A C H E R   L O G I C
  const staffVisibleClasses = useSelector(selectCurrentStaffClassView);
  // ######   E N D  :   S U B J E C T   T E A C H E R   L O G I C

  const modiSubjectList = useMemo(() => {
    const list = subjects?.filter(
      (item) =>
        (staffVisibleClasses
          ?.find((x) => x?.class_level === classLevelId)
          ?.subjects?.find((s) => s?.subject_id === item?.id)?.subject_id
          ? true
          : false) || isAdmin,
    );

    return list;
  }, [classLevelId, isAdmin, staffVisibleClasses, subjects]);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="95%">
        <Box display="flex">
          <Box
            width="25%"
            pad="34px"
            style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, position: 'relative' }}
          >
            <Text bold block size="16px">
              Add Paper
            </Text>

            <Box margin="15px 0" display="block">
              <Select
                placeholder="Select subject"
                label="Subject"
                spaceTop="40px"
                spaceBottom="30px"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e)}
                options={modiSubjectList.map((subject) => ({
                  label: subject.subject_name,
                  value: subject.id,
                }))}
                style={{ width: '100%' }}
              />
              <Box width="100%">
                <Input
                  placeholder="Enter paper name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  label="Paper name"
                  style={{ width: '100%' }}
                  spaceBottom="30px"
                />
              </Box>
              <Box width="100%">
                <Datepicker
                  range
                  block
                  label={'Validity Period'}
                  minDate={new Date()}
                  maxDate={moment(examEndDate).add(1, 'day').toDate()}
                  onChange={(val) => setDateData(val)}
                  value={dateData}
                  style={{ width: '103%' }}
                />
              </Box>
            </Box>

            <Box display="block">
              <Input
                placeholder="Enter duration"
                width={150}
                type="number"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                }}
                onBlur={() => {
                  if (startTimeObj) {
                    handleStartTime(startTimeObj);
                  }
                }}
                spaceTop="20px"
                spaceBottom="30px"
                label="Duration"
              />
              <Select
                placeholder="Minutes"
                width={100}
                spaceTop="20px"
                spaceBottom="30px"
                spaceLeft="20px"
                label="Minutes"
                disable
              />
            </Box>

            <div>
              <Grid default="max-content max-content">
                <Box>
                  <TimeInput
                    label="start time"
                    date={dateData?.[0]}
                    onChange={(e) => handleStartTime(e)}
                  />
                </Box>
                <Box display="flex" margin="20px 0 0 20px">
                  <Select
                    placeholder={endTime}
                    disable
                    label="End time"
                    style={{ width: '110px' }}
                  />
                </Box>
              </Grid>
            </div>

            <Box
              align="center"
              width="100%"
              style={{
                marginTop: '50px',
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
              }}
              pad="20px 0 0 0"
            >
              <Text block bold size="80px" color={Theme.PrimaryGreen}>
                {' '}
                {question_ids.length}
              </Text>
              <Text color={Theme.PrimaryGrey}> Question Selected </Text>

              <Box pad="100px 0 50px">
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  disabled={!dateData || !duration || !startTime || question_ids.length === 0}
                  spaceLeft
                  progress={isAddingPaper || isEditingPaper}
                  onClick={handleSubmit}
                >
                  {paper ? 'Edit Paper' : 'Add paper'}
                </Button>
              </Box>
            </Box>
          </Box>
          <Box
            width="75%"
            background={Theme.PrimaryBackground}
            height="100%"
            pad="40px 0 0 0"
            style={{ overflow: 'auto' }}
          >
            <Tabs activeTab={0} padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
              <Box label="Questions" persist={false}>
                {loadingQuestions ? (
                  <Box pad="150px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <>
                    {questions.length ? (
                      <>
                        <Grid default="1fr 1fr">
                          {questions.map((question) => (
                            <CardSelector
                              name="select"
                              value="1"
                              view="label"
                              checked={question_ids.includes(question.id!)}
                              onChange={(e) => handleQuestionSelection(e, question.id)}
                              label={
                                <Text color={Theme.PrimaryGrey}>
                                  {' '}
                                  <i className="saf-bookmark-2" style={{ fontSize: '18px' }} />{' '}
                                  topic name
                                </Text>
                              }
                              type="checkbox"
                              description={<>{parse(question.text || '')}</>}
                            />
                          ))}
                        </Grid>
                      </>
                    ) : (
                      <Box pad="150px 0">
                        <CustomEmptyState
                          image={Empty_Paper}
                          title="Nothing to see here"
                          info="Select subject to display list of questions"
                        />
                      </Box>
                    )}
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
                )}
              </Box>
              <Box label="Instructions" persist={false}>
                <Box pad="0 34px" margin="10px 0">
                  <Text uppercase bold size="10px" style={{ letterSpacing: '1px' }}>
                    Instruction List
                  </Text>
                  <Spacer space={8} />

                  <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="droppable">
                      {(provided) => {
                        return (
                          <div {...provided.droppableProps} ref={provided.innerRef}>
                            {instructions?.map((instruction, index) => {
                              return (
                                <Draggable
                                  key={instruction.id}
                                  draggableId={instruction.id}
                                  index={index}
                                >
                                  {(provided, snapshot) => {
                                    return (
                                      <InstructionList
                                        provided={provided}
                                        snapshot={snapshot}
                                        instruction={instruction}
                                        editInstruction={editInstruction}
                                        deleteInstruction={deleteInstruction}
                                        disableDelete={index === 0}
                                      />
                                    );
                                  }}
                                </Draggable>
                              );
                            })}
                          </div>
                        );
                      }}
                    </Droppable>
                  </DragDropContext>

                  <Box height="35px" />
                  <Button
                    color={Theme.PrimaryFontColor}
                    fontColor="#fff"
                    iconLeft={<i className="saf-add" style={{ fontSize: '15px' }} />}
                    spaceLeft="18px"
                    style={{ marginTop: '15px', marginBottom: '15px' }}
                    onClick={addNewInstruction}
                  >
                    <Text>Add Another</Text>
                  </Button>
                </Box>
              </Box>
            </Tabs>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default AddPaperModal;
