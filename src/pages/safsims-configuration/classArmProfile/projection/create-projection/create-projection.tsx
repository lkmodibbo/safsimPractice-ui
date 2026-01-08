import {
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Loader,
  RadioButton,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import {
  AnswerOption,
  CreateWeeklyAssessmentAnswerOptionRequest,
  CreateWeeklyAssessmentQuestionRequest,
  UpdateQuestionRequest,
  UpdateWeeklyAssessmentQuestionRequest,
  WeeklyAssessmentAnswerOptionDto,
  WeeklyAssessmentDto,
  WeeklyAssessmentQuestionRequest,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { useParams } from 'react-router-dom';
import { StylesConfig } from 'react-select';
import { SelectOptionType } from 'utils/types';
import { getUrlParam } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import { useAssessmentQuestion } from '../../hooks/useAssessmentQuestion';
import { useAssessmentSection } from '../../hooks/useAssessmentSection';
import { useBook } from '../../hooks/useBook';
import { useProjectionConfig } from '../../hooks/useProjectionConfig';
import { useWeeklyProjection } from '../../hooks/useWeeklyProjection';
import AddSectionModal from './modal/addSectionModal';
import AddWeekModal from './modal/addWeekModal';
import ConfigModal from './modal/configModal';
import DeleteSectionModal from './modal/deleteSectionModal';
import DuplicateSectionModal from './modal/duplicateSectionModal';
import ImportWeeksModal from './modal/ImportWeeksModal';

type QuestionType =
  | 'PERSONA'
  | 'BOOK'
  | 'CHECKLIST'
  | 'CHECK_BOX'
  | 'DROP_DOWN'
  | 'TEXT'
  | 'BOOK_RANGE'
  | undefined;

type DefaultFormType = {
  id: string | undefined;
  type: QuestionType | undefined;
  options: WeeklyAssessmentAnswerOptionDto[];
  title: string | undefined;
  order: number | undefined;
  book_id: string | undefined;
  visible_in_reports: boolean | undefined;
  visible_in_report_header: boolean | undefined;
  trash: string[]; // Used to identify the question options to be deleted
  _id?: string; // Used to identify the questions recieved from API
};

const colourOptions: SelectOptionType[] = [
  { value: '#36B37E', label: 'Green' },
  { value: '#0052CC', label: 'Blue' },
  { value: '#FF8B00', label: 'Orange' },
  { value: '#383a3f', label: 'Black' },
  { value: '#ba68c8', label: 'Purple' },
  { value: '#f44336', label: 'Red' },
  { value: '#e91e63', label: 'Pink' },
  { value: '#673ab7', label: 'Deep Purple' },
  { value: '#3f51b5', label: 'Indigo' },
  { value: '#2196f3', label: 'Light Blue' },
  { value: '#00bcd4', label: 'Cyan' },
  { value: '#009688', label: 'Teal' },
  { value: '#4caf50', label: 'Green' },
  { value: '#8bc34a', label: 'Light Green' },
  { value: '#cddc39', label: 'Lime' },
  { value: '#ffeb3b', label: 'Yellow' },
];

const dot = (color = 'transparent') => ({
  alignItems: 'center',
  display: 'flex',

  ':before': {
    backgroundColor: color,
    borderRadius: 20,
    content: '" "',
    display: 'block',
    marginRight: 8,
    height: 20,
    width: 20,
  },
});

const customStyles: StylesConfig<SelectOptionType> = {
  control: (styles) => ({ ...styles, backgroundColor: 'white' }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => {
    return {
      ...styles,
      backgroundColor: isDisabled ? undefined : data?.value,
      color: isDisabled ? '#ccc' : isSelected ? '#FFF' : '#FFF',
      cursor: isDisabled ? 'not-allowed' : 'default',

      ':active': {
        ...styles[':active'],
        backgroundColor: !isDisabled ? (isSelected ? data?.value : 'unset') : undefined,
      },
      ':hover': {
        ...styles[':hover'],
        backgroundColor: !isDisabled ? (isSelected ? data?.value : '#FFF') : undefined,
        color: !isDisabled ? (isSelected ? '#FFF' : data?.value) : undefined,
      },
    };
  },
  input: (styles) => ({ ...styles, ...dot() }),
  placeholder: (styles) => ({ ...styles, ...dot('#ccc') }),
  singleValue: (styles, { data }) => ({ ...styles, ...dot(data?.value) }),
};

const CreateProjectionConfig = ({}) => {
  const [addSection, setAddSection] = useState<string | boolean>(false);
  const [openDuplicateModal, setOpenDuplicateModal] = useState<string | boolean>(false);
  const [addWeek, setAddWeek] = useState<string | boolean>(false);
  const [openDeleteSectionModal, setOpenDeleteSectionModal] = useState(false);
  const [openConfigModal, setOpenConfigModal] = useState(false);
  const [activeSection, setActiveSection] = useState<WeeklyAssessmentDto | null>(null);

  const { id } = useParams();

  const urlLevel = id as string;
  const urlSubjectName = getUrlParam('sub_name') as string;
  const urlSubjectId = getUrlParam('sub_id') as string;

  // HANDLE SUBJECT LIST
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(
    urlSubjectId
      ? {
          label: urlSubjectName,
          value: urlSubjectId,
          extra: { id: urlSubjectId, subject_name: urlSubjectName },
        }
      : null,
  );
  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: urlLevel,
  });

  useEffect(() => {
    if (subjects?.length > 0) {
      setSelectedSubject({
        label: `${subjects[0]?.subject_name} (${subjects[0]?.subject_code})`,
        value: subjects[0]?.id,
        extra: subjects[0],
      });
    }
  }, [subjects]);

  // ######   S T A R T  : P R O J E C T I O N    C O N F I G   L O G I C
  const {
    loadingFetch: loadingProjectionConfig,
    projectionConfig,
    fetchProjectionConfig,
  } = useProjectionConfig();

  const onFetchProjectionConfig = useCallback(() => {
    if (selectedSubject?.value && urlLevel) {
      fetchProjectionConfig({ subjectId: selectedSubject?.value, classLevelId: urlLevel });
    }
  }, [fetchProjectionConfig, selectedSubject?.value, urlLevel]);

  useEffect(() => {
    onFetchProjectionConfig();
  }, [onFetchProjectionConfig]);

  const projectionConfigCallback = useCallback(
    () => onFetchProjectionConfig(),
    [onFetchProjectionConfig],
  );
  // ######   E N D  : P R O J E C T I O N    C O N F I G   L O G I C

  // ######   S T A R T  :  B O O K   L O G I C
  const { loadingFetch: loadingBooks, fetchBooks, books } = useBook();
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);
  // ######   E N D  :  B O O K   L O G I C

  // ######   S T A R T  :  W E E K L Y   P R O J E C T I O N   L O G I C
  // HANDLE WEEKLY PROJECTION FETCH
  const { loadingFetch: loadingWeekly, weeklyConfig, fetchWeeklyConfig } = useWeeklyProjection();
  useEffect(() => {
    if (selectedSubject?.value && projectionConfig?.track_progress) {
      fetchWeeklyConfig({ classLevelId: urlLevel, subjectId: selectedSubject?.value });
    }
  }, [fetchWeeklyConfig, selectedSubject?.value, urlLevel, projectionConfig?.track_progress]);
  // HANDLE WEEKLY PROJECTION CALLBACK
  const addWeekCallback = useCallback(() => {
    if (selectedSubject?.value) {
      fetchWeeklyConfig({ classLevelId: urlLevel, subjectId: selectedSubject?.value });
    }
  }, [urlLevel, fetchWeeklyConfig, selectedSubject?.value]);
  // ######   E N D  :  W E E K L Y   P R O J E C T I O N   L O G I C

  // ######   S T A R T  :  P R O J E C T I O N   A S S E S S M E N T  L O G I C
  // HANDLE PROJECTION ASSESSMENT SECTION FETCH
  const {
    loadingFetch: loadingAssessmentSection,
    assessmentSection,
    fetchAssessmentSection,
    putBulkAssessmentSection,
    loadingSave,
  } = useAssessmentSection();

  const onFetchAssessmentSection = useCallback(
    async ({ refreshQuestion }: { refreshQuestion: boolean }) => {
      if (selectedSubject?.value) {
        const { success, response } = await fetchAssessmentSection({
          classLevelId: urlLevel,
          subjectId: selectedSubject?.value,
        });
        if (success) {
          if (response?.length > 0) {
            setActiveSection(response[0]);
            if (refreshQuestion) {
              setQuestionForm([]);
            }
          } else {
            setActiveSection(null);
            setQuestionForm([]);
          }
        } else {
        }
      }
    },
    [urlLevel, fetchAssessmentSection, selectedSubject?.value],
  );

  useEffect(() => {
    onFetchAssessmentSection({ refreshQuestion: true });
  }, [onFetchAssessmentSection]);
  // HANDLE PROJECTION ASSESSMENT CALLBACK
  const addSectionCallback = useCallback(() => {
    onFetchAssessmentSection({ refreshQuestion: true });
  }, [onFetchAssessmentSection]);

  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T  L O G I C

  // ######   S T A R T  :  I M P O R T   W E E K L Y  &   A S S E S S M E N T   C O N F I G   L O G I C
  const [openWeeklyImport, setOpenWeeklyImport] = useState<'WEEKLY' | 'ASSESSMENT'>();
  const importWeeklyCallback = useCallback(() => {
    if (
      openWeeklyImport === 'WEEKLY' &&
      selectedSubject?.value &&
      projectionConfig?.track_progress
    ) {
      fetchWeeklyConfig({ classLevelId: urlLevel, subjectId: selectedSubject?.value });
    }

    if (openWeeklyImport === 'ASSESSMENT') {
      onFetchAssessmentSection({ refreshQuestion: true });
    }
    setOpenWeeklyImport(undefined);
  }, [
    fetchWeeklyConfig,
    onFetchAssessmentSection,
    openWeeklyImport,
    projectionConfig?.track_progress,
    selectedSubject?.value,
    urlLevel,
  ]);
  // ######   E N D  :  I M P O R T   W E E K L Y  &   A S S E S S M E N T   C O N F I G   L O G I C

  // ######   S T A R T  :  P R O J E C T I O N   A S S E S S M E N T   Q U E S T I O N   L O G I C
  const defaultForm = {
    id: uuidv4(),
    type: 'DROP_DOWN' as QuestionType,
    options: [],
    trash: [],
    book_id: '',
    order: 0,
    visible_in_reports: false,
    visible_in_report_header: false,
    title: 'How do you describe the student?',
  };

  const [questionForm, setQuestionForm] = useState<DefaultFormType[]>([defaultForm]);
  // HANDLE PROJECTION ASSESSMENT QUESTION FETCH
  const {
    loadingFetch: loadingAssessmentQuestion,
    loadingSave: loadingSaveQuestion,
    loadingDelete: loadingDeleteQuestion,
    fetchAssessmentQuestion,
    postAssessmentQuestion,
    deletAssessmentQuestion,
    putAssessmentQuestion,
    assessmentQuestion,
  } = useAssessmentQuestion();

  const onFetchAssessmentQuestion = useCallback(async () => {
    if (activeSection?.id) {
      const { success, response } = await fetchAssessmentQuestion({
        weeklyAssessmentId: activeSection?.id,
      });
      if (success) {
        const newList = response?.map((item) => ({
          id: item?.id,
          type: item?.weekly_assessment_answer_option_type,
          options: item?.weekly_assessment_answer_options ?? [],
          title: item?.text,
          order: item?.weekly_assessment_question_order,
          book_id: item?.book_id,
          visible_in_reports: item?.visible_in_reports,
          visible_in_report_header: item?.visible_in_report_header,
          trash: [],
          _id: item?.id,
        }));
        setQuestionForm(newList);
      } else {
        setQuestionForm([]);
      }
    }
  }, [activeSection?.id, fetchAssessmentQuestion]);

  useEffect(() => {
    onFetchAssessmentQuestion();
  }, [onFetchAssessmentQuestion]);

  const editSectionCallback = useCallback(() => {
    onFetchAssessmentSection({ refreshQuestion: false });
    onFetchAssessmentQuestion();
  }, [onFetchAssessmentQuestion, onFetchAssessmentSection]);

  const deleteQuestion = async (question_id) => {
    const newList = [...questionForm];
    const existIndex = newList?.findIndex((item) => item?.id === question_id);
    if (existIndex > -1) {
      if (newList[existIndex]?._id) {
        const { success } = await deletAssessmentQuestion(question_id);
        if (success) {
          setQuestionForm(newList.filter((item) => item?.id !== question_id));
        }
      } else {
        setQuestionForm(newList.filter((item) => item?.id !== question_id));
      }
    }
  };

  const updateQuestionTitle = (e, index) => {
    e?.stopPropagation();
    const value = e?.target?.value;
    const newList = [...questionForm];
    newList[index].title = value;
    setQuestionForm(newList);
  };

  const toggleVisibleInReport = (value, index) => {
    const newList = [...questionForm];
    newList[index].visible_in_reports = value;
    setQuestionForm(newList);
  };

  const toggleVisibleInReportHeader = (value, index) => {
    const newList = [...questionForm];
    newList[index].visible_in_report_header = value;
    setQuestionForm(newList);
  };

  const updateQuestionType = (type: QuestionType, index) => {
    const newList = [...questionForm];
    newList[index].type = type;
    setQuestionForm(newList);
  };

  const updateQuestionBook = (bookId: string, index: number) => {
    const newList = [...questionForm];
    newList[index].book_id = bookId;
    setQuestionForm(newList);
  };

  const addQuestionRow = () => {
    let maxOrder = 0;
    questionForm?.forEach((q) => {
      if ((q?.order || 0) > maxOrder) {
        maxOrder = q?.order || 0;
      }
    });
    setQuestionForm([...questionForm, { ...defaultForm, order: maxOrder + 1 }]);
  };

  const updateOptionTitle = (e, op_index, index) => {
    e?.stopPropagation();
    const value = e?.target?.value;
    const newList = [...questionForm];
    newList[index].options[op_index] = { ...newList[index].options[op_index], text: value };
    setQuestionForm(newList);
  };

  const updateOptionColor = (value, op_index, index) => {
    const newList = [...questionForm];
    newList[index].options[op_index] = { ...newList[index].options[op_index], color: value?.value };
    setQuestionForm(newList);
  };

  const addOption = (index) => {
    const newList = [...questionForm];

    const count = newList[index].options?.length + 1;
    let maxOrder = 0;

    newList[index].options?.forEach(
      (op) =>
        (op?.weekly_assessment_answer_option_order || 0) > maxOrder &&
        (maxOrder = op?.weekly_assessment_answer_option_order ?? 0),
    );

    newList[index].options.push({
      text: `Option ${count}`,
      weekly_assessment_answer_option_order: maxOrder + 1,
    });
    setQuestionForm(newList);
  };

  const deleteOption = (op_id, op_index, index) => {
    const newList = [...questionForm];

    newList[index].options = newList[index].options?.filter(
      (op, option_index) => option_index !== op_index,
    );

    if (op_id) {
      newList[index]['trash']?.push(op_id);
    }

    setQuestionForm(newList);
  };

  const saveAssessmentQuestions = async () => {
    const createPayload = {
      subject_id: selectedSubject?.value,
      weekly_assessment_id: activeSection?.id,
      weekly_assessment_question_requests: [] as WeeklyAssessmentQuestionRequest[],
    } as CreateWeeklyAssessmentQuestionRequest;

    const editPayload = {
      questions: [] as UpdateQuestionRequest[],
      subject_id: selectedSubject?.value,
      weekly_assessment_id: activeSection?.id,
    } as UpdateWeeklyAssessmentQuestionRequest;

    if (questionForm?.length > 0) {
      questionForm?.map((item, q_index) => {
        const newOptions: CreateWeeklyAssessmentAnswerOptionRequest[] = [];
        const editOptions: AnswerOption[] = [];

        if (item?.type === 'DROP_DOWN' || item?.type === 'CHECKLIST') {
          item?.options
            ?.filter((op) => op?.text !== '' && op?.text)
            ?.forEach((op, op_index) => {
              if (op?.id) {
                editOptions.push({
                  answer_option_id: op?.id,
                  answer_option_text: op?.text,
                  answer_option_order: op_index,
                  answer_option_color: op?.color ?? '',
                });
              } else {
                newOptions.push({
                  text: op?.text ?? '',
                  weekly_assessment_answer_option_order: op_index,
                  color: op?.color ?? '',
                });
              }
            });
        }

        const questionPayload: WeeklyAssessmentQuestionRequest = {
          text: item?.title,
          weekly_assessment_answer_option_type: item?.type,
          weekly_assessment_question_order: q_index,
          visible_in_reports: item?.visible_in_reports ?? false,
          visible_in_report_header: item?.visible_in_report_header ? true : false,
        };

        if (item?.type === 'BOOK' || item?.type === 'BOOK_RANGE') {
          questionPayload['book_id'] = item?.book_id;
        }

        if (item?._id) {
          questionPayload['new_answer_options'] = newOptions;
          questionPayload['answer_options_to_delete'] = item.trash;
          questionPayload['question_id'] = item?.id;
          questionPayload['answer_options'] = editOptions;
          editPayload?.questions?.push(questionPayload);
        } else {
          questionPayload['answer_option_text'] = newOptions;
          createPayload.weekly_assessment_question_requests?.push(questionPayload);
        }
      });

      if (createPayload?.weekly_assessment_question_requests?.length) {
        const { success } = await postAssessmentQuestion(createPayload);
        if (success) {
          onFetchAssessmentQuestion();
        }
      }

      if (editPayload?.questions?.length) {
        const editAction = await putAssessmentQuestion(editPayload);
        if (editAction?.success) {
          onFetchAssessmentQuestion();
        }
      }
    }
  };
  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T   Q U E S T I O N   L O G I C

  const [assessmentSections, setAssessmentSections] = useState(assessmentSection);

  useEffect(() => {
    setAssessmentSections(assessmentSection);
  }, [assessmentSection]);

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, type } = result;

    const updatedQuestions = Array.from(questionForm);

    if (type === 'QUESTION') {
      const [movedQuestion] = updatedQuestions.splice(source.index, 1);
      updatedQuestions.splice(destination.index, 0, movedQuestion);

      const reorderedQuestions = updatedQuestions.map((question, index) => ({
        ...question,
        order: index,
      }));

      setQuestionForm(reorderedQuestions);
    } else if (type === 'OPTION') {
      const targetQuestion = updatedQuestions?.find((q) =>
        q?.options?.some((option) => option?.id === result.draggableId),
      );

      if (!targetQuestion || !Array.isArray(targetQuestion.options)) {
        return;
      }

      const updatedOptions = Array.from(targetQuestion.options);
      const [movedOption] = updatedOptions.splice(source.index, 1);
      updatedOptions.splice(destination.index, 0, movedOption);

      targetQuestion.options = updatedOptions.map((option, index) => ({
        ...option,
        weekly_assessment_answer_option_order: index,
      }));

      updatedQuestions[source.droppableId] = targetQuestion;

      setQuestionForm(updatedQuestions);
    } else if (type === 'ASSESSMENT') {
      const items = Array.from(assessmentSection);
      const [reorderedItem] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, reorderedItem);
      const payload = items.map((item, index) => ({
        ...item,
        weekly_assessment_id: item?.id,
        class_level_id: urlLevel,
        subject_id: selectedSubject?.value,
        order: index,
      }));

      setAssessmentSections(payload);
      putBulkAssessmentSection(payload, () => editSectionCallback());
    }
  };

  return (
    <Box pad="20px 0">
      <Box pad="15px 30px">
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Grid default="minmax(auto, 500px) auto max-content">
            <Select
              width={350}
              label="Select subject to link to assessment"
              placeholder="Select subject"
              loading={loadingSubjects}
              options={subjects?.map((item) => ({
                label: `${item?.subject_name} (${item?.subject_code})`,
                value: item?.id,
                extra: item,
              }))}
              value={selectedSubject}
              onChange={(value) => setSelectedSubject(value)}
            />
            <Box />
            <Box />
          </Grid>
          {selectedSubject?.value && (
            <Box pad="5px 0" display="flex">
              <Text
                bold
                onClick={() => setOpenConfigModal(true)}
                style={{ marginLeft: 'auto', cursor: 'pointer' }}
              >
                <i className="saf-setting-2" /> Setting
              </Text>
            </Box>
          )}
        </Box>
        {selectedSubject?.value ? (
          <>
            <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box>
                <Text
                  block
                  bold
                  size={Theme.Paragraph}
                  style={{ margin: '20px 0', display: 'flex' }}
                >
                  Week breakdown{' '}
                  {projectionConfig?.track_progress && (
                    <span
                      onClick={() => setOpenWeeklyImport('WEEKLY')}
                      style={{ marginLeft: 'auto', cursor: 'pointer' }}
                    >
                      <i className="saf-import-1" /> Import Config
                    </span>
                  )}
                  {projectionConfig?.track_progress && weeklyConfig?.length > 0 && (
                    <span
                      onClick={() => setAddWeek('EDIT')}
                      style={{ marginLeft: '15px', cursor: 'pointer' }}
                    >
                      <i className="saf-edit" /> Edit
                    </span>
                  )}
                </Text>
                {projectionConfig?.track_progress ? (
                  <>
                    {loadingWeekly ? (
                      <Box align="center">
                        <Loader margin="auto" />
                      </Box>
                    ) : (
                      <Grid default="repeat(5, 1fr)">
                        <Button
                          height={100}
                          pale
                          style={{
                            borderColor: '#eaeaea',
                            color: `${Theme.PrimaryGrey}`,
                            margin: '1.5px',
                          }}
                          onClick={() => setAddWeek('CREATE')}
                        >
                          + Add week
                        </Button>

                        {weeklyConfig?.map((item) => {
                          return (
                            <Box
                              margin="1.5px"
                              style={{
                                border: '0.5px solid #eaeaea',
                                borderRadius: Theme.SecondaryRadius,
                              }}
                              key={item?.id}
                            >
                              <Text
                                block
                                bold
                                size={Theme.Paragraph}
                                style={{ backgroundColor: '#eaeaea', padding: '8px 10px' }}
                              >
                                {item?.title} {item?.revision_week ? '(Revision)' : null}
                              </Text>
                              <Text
                                block
                                bold
                                size={Theme.Paragraph}
                                color={Theme.PrimaryGrey}
                                style={{ padding: '5px 10px' }}
                              >
                                Projection
                              </Text>
                              <Text
                                block
                                bold
                                size={Theme.Paragraph}
                                style={{ padding: '5px 10px' }}
                              >
                                {item?.start} - {item?.end}
                              </Text>
                            </Box>
                          );
                        })}
                      </Grid>
                    )}
                  </>
                ) : (
                  <Text block align="center">
                    Projection Tracking is turned <b>OFF</b>. Click here to update
                    <span
                      onClick={() => setOpenConfigModal(true)}
                      style={{ cursor: 'pointer', color: Theme.PrimaryBlue }}
                    >
                      {' '}
                      <i className="saf-setting-2" />
                      settings.
                    </span>
                  </Text>
                )}
              </Box>
            </Box>
            <Box pad="15px 0">
              <DragDropContext onDragEnd={onDragEnd}>
                <Box>
                  <Text
                    block
                    bold
                    size={Theme.Paragraph}
                    style={{ margin: '20px 0', display: 'flex' }}
                  >
                    Assessment section
                    <span
                      onClick={() => setOpenWeeklyImport('ASSESSMENT')}
                      style={{ marginLeft: 'auto', cursor: 'pointer' }}
                    >
                      <i className="saf-import-1" /> Import Config
                    </span>
                    {activeSection?.id && (
                      <>
                        <span
                          onClick={() => setAddSection('EDIT')}
                          style={{ marginLeft: '10px', cursor: 'pointer', marginRight: '10px' }}
                        >
                          <i className="saf-edit" /> Edit
                        </span>

                        <span
                          onClick={() => setOpenDuplicateModal(true)}
                          style={{ cursor: 'pointer', marginRight: '10px' }}
                        >
                          <i className="saf-copy" /> Duplicate
                        </span>

                        <span
                          onClick={() => setOpenDeleteSectionModal(true)}
                          style={{ cursor: 'pointer', color: Theme.PrimaryRed }}
                        >
                          <i className="saf-trash" /> Delete
                        </span>
                      </>
                    )}
                  </Text>
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    {loadingAssessmentSection ? (
                      <Box align="center">
                        <Loader margin="auto" />
                      </Box>
                    ) : (
                      <>
                        <Droppable
                          droppableId="droppable2"
                          type="ASSESSMENT"
                          direction="horizontal"
                        >
                          {(provided) => {
                            return (
                              <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                style={{ display: 'flex', gap: '10px' }}
                              >
                                {assessmentSections?.map((item, index) => {
                                  const isActive = item?.id === activeSection?.id;
                                  return (
                                    <Draggable
                                      key={item.id}
                                      draggableId={item.id}
                                      index={index}
                                      type="ASSESSMENT"
                                    >
                                      {(provided, snapshot) => {
                                        return (
                                          <Box
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            snapshot={snapshot}
                                            {...provided.dragHandleProps}
                                            style={{
                                              alignItems: 'center',
                                              margin: '10px 0',
                                              display: 'inline-flex',
                                              ...provided.draggableProps.style,
                                            }}
                                          >
                                            <i
                                              className="saf-braille"
                                              style={{ color: Theme.PrimaryGrey }}
                                            />

                                            <Button
                                              spaceRight
                                              key={item?.id}
                                              pale
                                              iconLeft={<i className="saf-folder-2" />}
                                              style={{
                                                color: isActive
                                                  ? Theme.PrimaryBlue
                                                  : Theme.PrimaryGrey,
                                                margin: '0 5px 2px 0',
                                              }}
                                              color={
                                                isActive ? Theme.PrimaryBlue : Theme.PrimaryGrey
                                              }
                                              onClick={() => setActiveSection(item)}
                                              progress={loadingSave}
                                              disabled={loadingSave}
                                            >
                                              {item?.title}
                                            </Button>
                                          </Box>
                                        );
                                      }}
                                    </Draggable>
                                  );
                                })}
                                {provided.placeholder}
                              </div>
                            );
                          }}
                        </Droppable>
                      </>
                    )}
                    <Button
                      spaceLeft
                      pale
                      height={20}
                      width={20}
                      style={{
                        borderColor: '#eaeaea',
                        color: `${Theme.PrimaryGrey}`,
                        padding: '0',
                        backgroundColor: '#ededff',
                      }}
                      onClick={() => setAddSection(true)}
                      icon={<i className="saf-add" />}
                    />
                  </Box>
                </Box>
                {activeSection?.id && !loadingAssessmentSection && (
                  <Box pad="30px 0">
                    <Grid default="minmax(auto, 400px) auto max-content">
                      <Box />
                      <Box />
                      <Box pad="5px 0" display="inline-flex" style={{ alignItems: 'center' }}>
                        <Box>
                          <i className="saf-setting-2" />
                        </Box>
                        <Box margin="auto 0">
                          <Button
                            pale
                            spaceLeft
                            style={{
                              border: `1px solid ${Theme.PrimaryBorderColor}`,
                              color: `${Theme.PrimaryFontColor}`,
                            }}
                            onClick={() => onFetchAssessmentQuestion()}
                          >
                            Reset
                          </Button>
                        </Box>
                        <Box pad="10px 0">
                          <Button
                            spaceLeft
                            onClick={() => saveAssessmentQuestions()}
                            progress={loadingSaveQuestion}
                            disabled={loadingSaveQuestion}
                          >
                            Save entry
                          </Button>
                        </Box>
                      </Box>
                    </Grid>
                    {loadingAssessmentQuestion ? (
                      <Box align="center">
                        <Loader margin="auto" />
                      </Box>
                    ) : (
                      <>
                        <Box style={{ width: '100%' }}>
                          <Droppable droppableId="droppable" type="QUESTION">
                            {(provided) => {
                              return (
                                <div {...provided.droppableProps} ref={provided.innerRef}>
                                  {questionForm
                                    ?.sort((a, b) => {
                                      if ((a?.order || 0) > (b?.order || 0)) {
                                        return 1;
                                      } else {
                                        return -1;
                                      }
                                    })
                                    ?.map((item, index) => {
                                      return (
                                        <Draggable
                                          key={item.id}
                                          draggableId={item.id}
                                          index={index}
                                          type="QUESTION"
                                        >
                                          {(provided, snapshot) => {
                                            return (
                                              <Box
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                snapshot={snapshot}
                                                {...provided.dragHandleProps}
                                                display="flex"
                                                style={{
                                                  alignItems: 'start',
                                                  margin: '10px 0',
                                                  ...provided.draggableProps.style,
                                                }}
                                              >
                                                <i
                                                  className="saf-braille"
                                                  style={{ color: Theme.PrimaryGrey }}
                                                />
                                                <Box style={{ width: '100%' }}>
                                                  <Grid
                                                    default="repeat(2, 1fr)"
                                                    md="repeat(2, 1fr)"
                                                    sm="repeat(1, 1fr)"
                                                    key={item?.id}
                                                    style={{
                                                      border: `0.5px solid ${Theme.PrimaryGrey}`,
                                                      padding: '5px 10px',
                                                      margin: '0 0 20px',
                                                      borderRadius: Theme.PrimaryRadius,
                                                    }}
                                                  >
                                                    <Box
                                                      display="flex"
                                                      style={{ flexWrap: 'wrap' }}
                                                    >
                                                      <Input
                                                        placeholder="Enter title here"
                                                        label={`Question ${index + 1}`}
                                                        value={item?.title}
                                                        style={{
                                                          width: '100%',
                                                          borderTop: 'none',
                                                          borderLeft: 'none',
                                                          borderRight: 'none',
                                                        }}
                                                        onChange={(e) =>
                                                          updateQuestionTitle(e, index)
                                                        }
                                                      />
                                                    </Box>
                                                    <Box pad="0 10px">
                                                      <Text block style={{ marginLeft: '10px' }}>
                                                        Select Input Type
                                                      </Text>
                                                      <Box>
                                                        <RadioButton
                                                          size="15px"
                                                          color={Theme.PrimaryGreen}
                                                          name={`input_type_${item?.id}`}
                                                          label="Dropdown"
                                                          checked={item?.type === 'DROP_DOWN'}
                                                          onClick={() =>
                                                            updateQuestionType('DROP_DOWN', index)
                                                          }
                                                        />
                                                        <RadioButton
                                                          size="15px"
                                                          color={Theme.PrimaryGreen}
                                                          name={`input_type_${item?.id}`}
                                                          label="Checkbox"
                                                          checked={item?.type === 'CHECK_BOX'}
                                                          onClick={() =>
                                                            updateQuestionType('CHECK_BOX', index)
                                                          }
                                                        />
                                                        <RadioButton
                                                          size="15px"
                                                          color={Theme.PrimaryGreen}
                                                          name={`input_type_${item?.id}`}
                                                          label="Text"
                                                          checked={item?.type === 'TEXT'}
                                                          onClick={() =>
                                                            updateQuestionType('TEXT', index)
                                                          }
                                                        />
                                                        <RadioButton
                                                          size="15px"
                                                          color={Theme.PrimaryGreen}
                                                          name={`input_type_${item?.id}`}
                                                          label="Check List"
                                                          checked={item?.type === 'CHECKLIST'}
                                                          onClick={() =>
                                                            updateQuestionType('CHECKLIST', index)
                                                          }
                                                        />

                                                        <RadioButton
                                                          size="15px"
                                                          color={Theme.PrimaryGreen}
                                                          name={`input_type_${item?.id}`}
                                                          label="Book"
                                                          checked={
                                                            item?.type === 'BOOK' ||
                                                            item?.type === 'BOOK_RANGE'
                                                          }
                                                          onClick={() =>
                                                            updateQuestionType('BOOK', index)
                                                          }
                                                        />

                                                        <RadioButton
                                                          size="15px"
                                                          color={Theme.PrimaryGreen}
                                                          name={`input_type_${item?.id}`}
                                                          label="Persona"
                                                          checked={item?.type === 'PERSONA'}
                                                          onClick={() =>
                                                            updateQuestionType('PERSONA', index)
                                                          }
                                                        />
                                                      </Box>
                                                    </Box>
                                                    {item?.type === 'BOOK' ||
                                                    item?.type === 'BOOK_RANGE' ? (
                                                      <Box>
                                                        <Grid
                                                          default="200px auto"
                                                          md="200px auto"
                                                          sm="repeat(1, 1fr)"
                                                        >
                                                          <Box pad="5px 0" margin="0 10px 0 0">
                                                            <Select
                                                              block
                                                              label={`Book`}
                                                              placeholder="Select book..."
                                                              options={books?.map((item) => ({
                                                                label: item?.title,
                                                                value: item?.id,
                                                              }))}
                                                              onChange={(value) =>
                                                                updateQuestionBook(
                                                                  value?.value,
                                                                  index,
                                                                )
                                                              }
                                                              value={{
                                                                label: books?.find(
                                                                  (bk) => bk?.id === item?.book_id,
                                                                )?.title,
                                                                value: item?.book_id,
                                                              }}
                                                            />
                                                          </Box>

                                                          <Box>
                                                            <span
                                                              onClick={(e) => {
                                                                e?.stopPropagation();
                                                                updateQuestionType(
                                                                  item?.type === 'BOOK_RANGE'
                                                                    ? 'BOOK'
                                                                    : 'BOOK_RANGE',
                                                                  index,
                                                                );
                                                              }}
                                                            >
                                                              <Checkbox
                                                                label="Include Range"
                                                                checked={
                                                                  item?.type === 'BOOK_RANGE'
                                                                }
                                                              />
                                                            </span>
                                                          </Box>
                                                        </Grid>
                                                      </Box>
                                                    ) : null}
                                                    {item?.type === 'DROP_DOWN' ||
                                                    item?.type === 'CHECKLIST' ? (
                                                      <Droppable
                                                        droppableId={`options-${item?.id}`}
                                                        type="OPTION"
                                                      >
                                                        {(provided) => {
                                                          return (
                                                            <div
                                                              {...provided.droppableProps}
                                                              ref={provided.innerRef}
                                                            >
                                                              <Box pad="5px 0">
                                                                {item?.options
                                                                  ?.sort((a, b) => {
                                                                    if (
                                                                      (a?.weekly_assessment_answer_option_order ||
                                                                        0) >
                                                                      (b?.weekly_assessment_answer_option_order ||
                                                                        0)
                                                                    ) {
                                                                      return 1;
                                                                    } else {
                                                                      return -1;
                                                                    }
                                                                  })
                                                                  ?.map((op, op_index) => {
                                                                    return (
                                                                      <Draggable
                                                                        key={op?.id}
                                                                        draggableId={op?.id}
                                                                        index={op_index}
                                                                        type="OPTION"
                                                                      >
                                                                        {(provided, snapshot) => {
                                                                          return (
                                                                            <Box
                                                                              ref={
                                                                                provided.innerRef
                                                                              }
                                                                              {...provided.draggableProps}
                                                                              snapshot={snapshot}
                                                                              {...provided.dragHandleProps}
                                                                              display="flex"
                                                                              style={{
                                                                                alignItems: 'start',
                                                                                margin: '10px 0',
                                                                                ...provided
                                                                                  .draggableProps
                                                                                  .style,
                                                                              }}
                                                                            >
                                                                              <Text
                                                                                key={op?.id}
                                                                                style={{
                                                                                  display: 'flex',
                                                                                  gap: '8px',
                                                                                  alignItems:
                                                                                    'center',
                                                                                }}
                                                                              >
                                                                                <i
                                                                                  className="saf-braille"
                                                                                  style={{
                                                                                    color:
                                                                                      Theme.PrimaryGrey,
                                                                                  }}
                                                                                />
                                                                                {op_index + 1}
                                                                                <Input
                                                                                  placeholder="Enter option here"
                                                                                  value={op?.text}
                                                                                  style={{
                                                                                    width: 'auto',
                                                                                    borderTop:
                                                                                      'none',
                                                                                    borderLeft:
                                                                                      'none',
                                                                                    borderRight:
                                                                                      'none',
                                                                                    margin:
                                                                                      '2px 5px',
                                                                                  }}
                                                                                  onChange={(e) =>
                                                                                    updateOptionTitle(
                                                                                      e,
                                                                                      op_index,
                                                                                      index,
                                                                                    )
                                                                                  }
                                                                                />
                                                                                {item?.visible_in_reports &&
                                                                                  item?.type ===
                                                                                    'DROP_DOWN' && (
                                                                                    <Select
                                                                                      styles={
                                                                                        customStyles
                                                                                      }
                                                                                      placeholder="Select a background"
                                                                                      isClearable
                                                                                      options={
                                                                                        colourOptions
                                                                                      }
                                                                                      value={
                                                                                        op?.color
                                                                                          ? {
                                                                                              value:
                                                                                                op?.color,
                                                                                              label:
                                                                                                colourOptions?.find(
                                                                                                  (
                                                                                                    item,
                                                                                                  ) =>
                                                                                                    item?.value ===
                                                                                                    op?.color,
                                                                                                )
                                                                                                  ?.label ??
                                                                                                op?.color,
                                                                                            }
                                                                                          : null
                                                                                      }
                                                                                      onChange={(
                                                                                        value,
                                                                                      ) =>
                                                                                        updateOptionColor(
                                                                                          value,
                                                                                          op_index,
                                                                                          index,
                                                                                        )
                                                                                      }
                                                                                    />
                                                                                  )}
                                                                                <span
                                                                                  style={{
                                                                                    color:
                                                                                      '#ed5485',
                                                                                    background:
                                                                                      '#ffe8f0',
                                                                                    borderColor:
                                                                                      '#ED5485',
                                                                                    fontSize:
                                                                                      '23px',
                                                                                    width: '42px',
                                                                                    height: '42px',
                                                                                    textAlign:
                                                                                      'center',
                                                                                    padding:
                                                                                      '5px 0',
                                                                                    cursor:
                                                                                      'pointer',
                                                                                    borderRadius:
                                                                                      Theme.PrimaryRadius,
                                                                                  }}
                                                                                  onClick={() =>
                                                                                    deleteOption(
                                                                                      op?.id,
                                                                                      op_index,
                                                                                      index,
                                                                                    )
                                                                                  }
                                                                                >
                                                                                  <i className="saf-trash" />
                                                                                </span>
                                                                              </Text>{' '}
                                                                            </Box>
                                                                          );
                                                                        }}
                                                                      </Draggable>
                                                                    );
                                                                  })}
                                                                {provided.placeholder}

                                                                <Spacer />
                                                                <Button
                                                                  height={30}
                                                                  width={110}
                                                                  style={{
                                                                    backgroundColor: '#eaeaea',
                                                                    color: `${Theme.PrimaryFontColor}`,
                                                                  }}
                                                                  onClick={() => addOption(index)}
                                                                >
                                                                  + Add option
                                                                </Button>
                                                              </Box>
                                                            </div>
                                                          );
                                                        }}
                                                      </Droppable>
                                                    ) : item?.type === 'BOOK' ||
                                                      item?.type === 'BOOK_RANGE' ? null : (
                                                      <Box />
                                                    )}
                                                    <Box display="flex" align="right">
                                                      <Box>
                                                        <span
                                                          onClick={() =>
                                                            toggleVisibleInReport(
                                                              !item?.visible_in_reports,
                                                              index,
                                                            )
                                                          }
                                                        >
                                                          <Checkbox
                                                            label="Visible in Report"
                                                            checked={item?.visible_in_reports}
                                                          />
                                                        </span>

                                                        <span
                                                          onClick={() =>
                                                            toggleVisibleInReportHeader(
                                                              !item?.visible_in_report_header,
                                                              index,
                                                            )
                                                          }
                                                        >
                                                          <Checkbox
                                                            label="Visible in Report Header"
                                                            checked={item?.visible_in_report_header}
                                                          />
                                                        </span>
                                                      </Box>
                                                      {questionForm?.length > 1 ? (
                                                        <Button
                                                          disabled={loadingDeleteQuestion}
                                                          loading={loadingDeleteQuestion}
                                                          color={Theme.PrimaryRed}
                                                          onClick={() => deleteQuestion(item?.id)}
                                                          style={{ margin: '0 0 0 auto' }}
                                                        >
                                                          <i className="saf-trash" /> Delete
                                                          Question
                                                        </Button>
                                                      ) : null}
                                                    </Box>
                                                  </Grid>
                                                </Box>
                                              </Box>
                                            );
                                          }}
                                        </Draggable>
                                      );
                                    })}
                                  {provided.placeholder}
                                </div>
                              );
                            }}
                          </Droppable>

                          <Box pad="10px 0" style={{ display: 'flex' }}>
                            <Button
                              pale
                              style={{ margin: '0 auto' }}
                              onClick={() => addQuestionRow()}
                            >
                              + Add Question
                            </Button>
                          </Box>
                        </Box>
                      </>
                    )}
                  </Box>
                )}
              </DragDropContext>
            </Box>
          </>
        ) : null}
      </Box>
      <AddWeekModal
        subject={selectedSubject?.extra}
        classLevelId={urlLevel}
        open={addWeek}
        callback={addWeekCallback}
        weeklyConfig={weeklyConfig}
        close={() => setAddWeek(false)}
      />
      <AddSectionModal
        subject={selectedSubject?.extra}
        classLevelId={urlLevel}
        open={addSection}
        callback={addSection === 'EDIT' ? editSectionCallback : addSectionCallback}
        close={() => setAddSection(false)}
        activeSection={activeSection}
        count={assessmentSection?.length}
      />
      <DeleteSectionModal
        callback={addSectionCallback}
        activeSection={activeSection}
        assessmentQuestions={assessmentQuestion}
        open={openDeleteSectionModal}
        close={() => setOpenDeleteSectionModal(false)}
      />
      <DuplicateSectionModal
        subject={selectedSubject?.extra}
        classLevelId={urlLevel}
        open={openDuplicateModal}
        callback={addSectionCallback}
        close={() => setOpenDuplicateModal(false)}
        activeSection={activeSection}
        count={assessmentSection?.length}
        assessmentQuestions={assessmentQuestion}
      />
      <ConfigModal
        subject={selectedSubject?.extra}
        classLevelId={urlLevel}
        config={projectionConfig}
        open={openConfigModal}
        onClose={() => setOpenConfigModal(false)}
        callback={projectionConfigCallback}
      />

      {openWeeklyImport && (
        <ImportWeeksModal
          targetClassLevel={urlLevel}
          targetSubject={selectedSubject}
          callback={importWeeklyCallback}
          type={openWeeklyImport}
          open={openWeeklyImport ? true : false}
          onClose={() => setOpenWeeklyImport(undefined)}
        />
      )}
    </Box>
  );
};

export default CreateProjectionConfig;
