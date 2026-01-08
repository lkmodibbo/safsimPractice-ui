import { Box, Button, Input, Select, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

import DatePicker from 'components/datepicker';
import {
  AcademicProfileQuestionDto,
  AcademicProfileQuestionOptionDto,
  AcademicProfileSectionDto,
  AcademicProfileTemplateDto,
  CreateAcademicProfileTemplateRequest,
} from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { MonthType } from 'utils/types';
import { getFirstDateByMonthYear } from 'utils/utils';
import useAcademicProfileConfig from '../hooks/useAcademicProfileConfig';

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

const dataSourceOptions = [
  'DAYS_ABSENT',
  'DAYS_LATE',
  'DAYS_PRESENT',
  'PROGRESS_STATUS',
  'PROGRESS_STATUS_PAGES',
];

const dummy_template = {
  sections: [
    {
      questions: [
        {
          data_source_type: undefined,
          description: 'no Description',
          options: [],
          question_order: 1,
          question_type: 'DATA_SOURCE',
          text: 'Question 1',
        },
      ],
      section_order: 1,
      title: 'Section 1',
    },
  ],
  title: 'New Template',
  start_month: 'JANUARY',
  end_month: 'DECEMBER',
};

type AcademicProfileConfigProps = {
  mode: {
    edit: string;
    templateId: string | undefined;
  } | null;
  sessionId: string;
  classLevelId: string;
  goBack: (refresh: any) => void;
};

const AcademicProfileConfig = ({
  classLevelId,
  sessionId,
  mode,
  goBack,
}: AcademicProfileConfigProps) => {
  const [template, setTemplate] = useState<AcademicProfileTemplateDto>(
    dummy_template as AcademicProfileTemplateDto,
  );

  const [dateRange, setDateRange] = useState({
    start: moment().startOf('month').toISOString(),
    end: moment().startOf('month').toISOString(),
  });

  const {
    loadingSave,
    postAcademicProfileConfig,
    putAcademicProfileConfig,
    fetchSingleAcademicProfileConfig,
    loadingFetch,
  } = useAcademicProfileConfig();

  const isEditMode = mode?.edit === 'EDIT';

  // ######   S T A R T  : E X I S T I NG   T E M P L A T E   D A T A
  const fetchExistingTemplate = useCallback(
    async (templateId) => {
      if (templateId) {
        const { success, response } = await fetchSingleAcademicProfileConfig(templateId);
        if (success) {
          if (
            response?.start_month &&
            response?.start_year &&
            response?.end_month &&
            response?.end_year
          ) {
            const startDate = getFirstDateByMonthYear({
              month: response.start_month as MonthType,
              year: response.start_year as number,
            });
            const endDate = getFirstDateByMonthYear({
              month: response.end_month as MonthType,
              year: response.end_year as number,
            });

            setDateRange(() => ({
              start: startDate,
              end: endDate,
            }));
          }

          setTemplate(() => response);
        }
      }
    },
    [fetchSingleAcademicProfileConfig],
  );

  useEffect(() => {
    if (mode?.templateId && isEditMode) {
      fetchExistingTemplate(mode?.templateId);
    }
  }, [isEditMode, fetchExistingTemplate, mode?.templateId]);
  // ######   E N D  : E X I S T I NG   T E M P L A T E   D A T A

  // ######   S T A R T  : C O L L A P S E   L O G I C
  const [collapseList, setCollapseList] = useState({});

  const addCollapse = (sectionIndex) => {
    const newList = { ...collapseList };
    newList[sectionIndex] = true;
    setCollapseList(newList);
  };

  const removeCollapse = (sectionIndex) => {
    const newList = { ...collapseList };
    delete newList[sectionIndex];
    setCollapseList(newList);
  };
  // ######   E N D  : C O L L A P S E   L O G I C
  const handleTemplateTitle = (e) => {
    e?.stopPropagation();
    const newTemplate = {
      ...template,
      title: e?.target?.value,
    };
    setTemplate(() => newTemplate);
  };

  // ######   S T A R T  : S E C T I O N   L O G I C
  const addSection = () => {
    if (template?.sections) {
      const newList = [...template?.sections];
      const count = newList?.length;
      const newSection: AcademicProfileSectionDto = {
        title: `Section ${count + 1}`,
        section_order: count + 1,
        questions: [
          {
            data_source_type: undefined,
            description: '',
            options: [],
            question_order: 1,
            question_type: 'DATA_SOURCE',
            text: 'Question 1',
          },
        ],
      };
      const newTemplate = {
        ...template,
        sections: [...newList, newSection],
      };
      setTemplate(() => newTemplate);
    }
  };

  const handleSectionTitle = ({ e, sectionIndex }) => {
    e?.stopPropagation();
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...template?.sections];
      newList[sectionIndex].title = e?.target?.value;
      const newTemplate = { ...template, sections: newList };
      setTemplate(() => newTemplate);
    }
  };

  const handleSectionDelete = (sectionIndex) => {
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...template?.sections];
      newList.splice(sectionIndex, 1);
      const newTemplate = { ...template, sections: newList };
      setTemplate(() => newTemplate);
    }
  };
  // ######   E N D  : S E C T I O N   L O G I C

  // ######   S T A R T  : Q U E S TI O N   L O G I C
  const addQuestion = (sectionIndex) => {
    const newQuestion: AcademicProfileQuestionDto = {
      data_source_type: undefined,
      description: '',
      options: [],
      question_order: 1,
      question_type: 'DATA_SOURCE',
      text: 'Question 1',
    };

    if (sectionIndex > -1 && template?.sections) {
      const newList = [...template?.sections];
      if (newList[sectionIndex].questions) {
        const count = newList[sectionIndex]?.questions?.length ?? 0;
        newList[sectionIndex]?.questions?.push({
          ...newQuestion,
          question_order: count + 1,
          text: `Question ${count + 1}`,
        });
        const newTemplate = { ...template, sections: newList };
        setTemplate(() => newTemplate);
      }
    }
  };

  const handleQuestionText = ({ e, sectionIndex, questionIndex, field }) => {
    e?.stopPropagation();
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...(template?.sections || [])];

      const section = newList[sectionIndex];
      if (!section?.questions || !section.questions[questionIndex]) {
        return; // Exit early if section or question is undefined
      }

      section.questions[questionIndex][field] = e?.target?.value ?? '';

      const newTemplate = { ...template, sections: newList };
      setTemplate(() => newTemplate);
    }
  };

  const handleQuestionType = ({ value, sectionIndex, questionIndex, field }) => {
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...(template?.sections || [])];

      const section = newList[sectionIndex];
      if (!section?.questions || !section.questions[questionIndex]) {
        return; // Exit early if section or question is undefined
      }

      section.questions[questionIndex][field] = value;

      const newTemplate = { ...template, sections: newList };
      setTemplate(() => newTemplate);
    }
  };

  const handleQuestionDelete = ({ sectionIndex, questionIndex }) => {
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...(template?.sections || [])];
      if (newList[sectionIndex].questions) {
        const section = newList[sectionIndex];
        if (!section?.questions || !section.questions[questionIndex]) {
          return; // Exit early if section or question is undefined
        }

        section.questions.splice(questionIndex, 1);
        const newTemplate = { ...template, sections: newList };
        setTemplate(() => newTemplate);
      }
    }
  };
  // ######   E N D  :  Q U E S TI O N   L O G I C

  // ######   S T A R T  :  O P T I O N   L O G I C
  const addOption = ({ sectionIndex, questionIndex }) => {
    const newOption: AcademicProfileQuestionOptionDto = {
      description: '',
      option_order: 1,
      text: 'Option',
    };

    if (sectionIndex > -1 && template?.sections) {
      const newList = [...(template?.sections || [])];
      if (newList[sectionIndex].questions) {
        const section = newList[sectionIndex];
        if (!section?.questions || !section.questions[questionIndex]) {
          return; // Exit early if section or question is undefined
        }

        const question = section?.questions[questionIndex];
        if (!question.options) {
          return; // Exit early if options is undefined
        }

        const count = question?.options?.length;

        question?.options.push({
          ...newOption,
          option_order: count + 1,
          text: `Option ${count + 1}`,
        });

        const newTemplate = { ...template, sections: newList };
        setTemplate(() => newTemplate);
      }
    }
  };
  const handleOptionText = ({ e, sectionIndex, questionIndex, optionIndex, field }) => {
    e?.stopPropagation();
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...(template?.sections || [])];
      if (newList[sectionIndex].questions) {
        const section = newList[sectionIndex];
        if (!section?.questions || !section.questions[questionIndex]) {
          return; // Exit early if section or question is undefined
        }

        const question = section?.questions[questionIndex];
        if (!question.options || !question.options[optionIndex]) {
          return; // Exit early if options is undefined
        }

        question.options[optionIndex][field] = e?.target?.value ?? '';
        const newTemplate = { ...template, sections: newList };
        setTemplate(() => newTemplate);
      }
    }
  };

  const handleOptionDelete = ({ sectionIndex, questionIndex, optionIndex }) => {
    if (sectionIndex > -1 && template?.sections) {
      const newList = [...(template?.sections || [])];
      if (newList[sectionIndex].questions) {
        const section = newList[sectionIndex];
        if (!section?.questions || !section.questions[questionIndex]) {
          return; // Exit early if section or question is undefined
        }

        const question = section?.questions[questionIndex];
        if (!question.options || !section.questions[optionIndex]) {
          return; // Exit early if options is undefined
        }

        question.options.splice(optionIndex, 1);
        const newTemplate = { ...template, sections: newList };
        setTemplate(() => newTemplate);
      }
    }
  };
  // ######   E N D  :  O P T I O N   L O G I C

  const getActiveTab = (questionType) => {
    switch (questionType) {
      case 'DATA_SOURCE':
        return 0;
      case 'OPTIONS':
        return 1;
      case 'NOTE':
        return 2;
      case 'OPTIONS_WITH_COMMENTS':
        return 3;
      default:
        return;
    }
  };

  const onSubmit = async () => {
    if (isEditMode) {
      const editPayload = {
        end_month: moment(dateRange?.end).format('MMMM').toUpperCase() as MonthType,
        end_year: parseInt(moment(dateRange?.end).format('YYYY')),
        start_month: moment(dateRange?.start).format('MMMM').toUpperCase() as MonthType,
        start_year: parseInt(moment(dateRange?.start).format('YYYY')),
        sesssion_id: template?.session?.id,
        new_sections: [] as any[],
        updated_sections: [] as any[],
        profile_template_id: template?.id as string,
        title: template?.title as string,
      } as any;

      template?.sections?.forEach((section, sectionIndex) => {
        if (section?.id) {
          const updated_questions: any[] = [];
          const new_questions: any[] = [];

          section?.questions?.forEach((question, questionIndex) => {
            if (question?.id) {
              const updated_options: any[] = [];
              const new_options: any[] = [];

              question?.options?.forEach((option, optionIndex) => {
                if (option?.id) {
                  updated_options?.push({
                    option_id: option?.id,
                    description: option?.description,
                    order: optionIndex + 1,
                    text: option?.text,
                  });
                } else {
                  new_options?.push({
                    description: option?.description,
                    order: optionIndex + 1,
                    text: option?.text,
                  });
                }
              });

              updated_questions.push({
                question_id: question.id,
                data_source_type: question?.data_source_type ?? null,
                description: question?.description,
                order: questionIndex + 1,
                question_type: question?.question_type,
                text: question?.text,
                updated_options,
                new_options,
              });
            } else {
              new_questions.push({
                data_source_type: question?.data_source_type ?? null,
                description: question?.description,
                order: questionIndex + 1,
                question_type: question?.question_type,
                text: question?.text,
                options:
                  (question?.options?.length || 0) > 0
                    ? question?.options?.map((option, optionIndex) => ({
                        description: option?.description,
                        order: optionIndex + 1,
                        text: option?.text,
                      }))
                    : null,
              });
            }
          });

          editPayload?.updated_sections.push({
            section_id: section?.id,
            order: sectionIndex + 1,
            title: section?.title,
            new_questions,
            updated_questions,
          });
        } else {
          editPayload?.new_sections.push({
            order: sectionIndex + 1,
            title: section?.title,
            questions: section?.questions?.map((question, questionIndex) => ({
              data_source_type: question?.data_source_type ?? null,
              description: question?.description,
              order: questionIndex + 1,
              question_type: question?.question_type,
              text: question?.text,
              options:
                (question?.options?.length || 0) > 0
                  ? question?.options?.map((option, optionIndex) => ({
                      description: option?.description,
                      order: optionIndex + 1,
                      text: option?.text,
                    }))
                  : null,
            })),
          });
        }
      });

      const { success: editSuccess } = await putAcademicProfileConfig(editPayload);

      if (editSuccess) {
        goBack(true);
      }
    } else {
      const createPayload = {
        end_month: moment(dateRange?.end).format('MMMM').toUpperCase() as MonthType,
        end_year: parseInt(moment(dateRange?.end).format('YYYY')),
        start_month: moment(dateRange?.start).format('MMMM').toUpperCase() as MonthType,
        start_year: parseInt(moment(dateRange?.start).format('YYYY')),
        session_id: sessionId,
        class_level_id: classLevelId,
        title: template?.title,
        sections: template?.sections?.map((section, sectionIndex) => ({
          order: sectionIndex + 1,
          title: section?.title,
          questions: section?.questions?.map((question, questionIndex) => ({
            data_source_type: question?.data_source_type ?? null,
            description: question?.description,
            order: questionIndex + 1,
            question_type: question?.question_type,
            text: question?.text,
            options:
              (question?.options?.length || 0) > 0
                ? question?.options?.map((option, optionIndex) => ({
                    description: option?.description,
                    order: optionIndex + 1,
                    text: option?.text,
                  }))
                : null,
          })),
        })),
      } as CreateAcademicProfileTemplateRequest;
      const { success: createSuccess } = await postAcademicProfileConfig(createPayload);

      if (createSuccess) {
        goBack(true);
      }
    }
  };

  return (
    <Box pad="0">
      <Box
        pad="20px"
        margin="0 0 20px 0"
        style={{ border: borderValue, borderRadius: Theme.PrimaryRadius }}
      >
        <Box display="flex" pad="10px 0" style={{ alignItems: 'center' }}>
          <Box
            style={{
              padding: '3px',
              border: borderValue,
              borderRadius: Theme.PrimaryRadius,
              margin: '5px',
              display: 'flex',
            }}
          >
            <span
              style={{
                padding: '5px',
                background: `${Theme.PrimaryBorderColor}40`,
                width: '35px',
                height: '35px',
                alignItems: 'flex',
                display: 'flex',
              }}
            >
              <i className="saf-note-2" style={{ fontSize: '24px' }} />
            </span>
          </Box>
          <Box>
            <Text bold>Template Title [Session : {sessionId}]</Text>
            <Spacer />
            <Text size="10px">Title of template and it's season</Text>
          </Box>
          <Box margin="0 0 0 auto" display="flex">
            <Button
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              pale
              style={{ margin: `0 10px 0 auto` }}
              onClick={() => goBack(false)}
            >
              Cancel
            </Button>
            <Button progress={loadingSave} onClick={() => onSubmit()}>
              Save
            </Button>
          </Box>
        </Box>
        <Box pad="20px 0 0 0">
          <Input
            label="Template title"
            value={template?.title}
            onChange={(e) => handleTemplateTitle(e)}
            placeholder="E.g Madrasa main template..."
            style={{ minWidth: '250px' }}
          />
        </Box>

        <Box
          display="flex"
          style={{
            border: borderValue,
            padding: '10px 5px 5px 5px',
            margin: '10px 0 0 0',
            borderRadius: Theme.SecondaryRadius,
            alignItems: 'center',
            background: `${Theme.PrimaryBorderColor}40`,
          }}
        >
          <Box pad="20px 10px 10px 0">
            <DatePicker
              label={<Text size="10px">Start </Text>}
              hideDay
              value={dateRange?.start}
              onDateChange={(date) =>
                setDateRange((prev) => ({
                  ...prev,
                  start: moment(date).startOf('month').toISOString(),
                }))
              }
            />
          </Box>
          <Box pad="20px 10px 10px 0">
            <DatePicker
              label={<Text size="10px">End </Text>}
              hideDay
              value={dateRange?.end}
              onDateChange={(date) =>
                setDateRange((prev) => ({
                  ...prev,
                  end: moment(date).startOf('month').toISOString(),
                }))
              }
            />
          </Box>
          <Text>
            <i className="saf-info-circle" />
            Please set a start date and end date for the calculation of data source value added to
            this template
          </Text>
        </Box>
      </Box>

      {template?.sections?.map((section, sectionIndex) => {
        return (
          <Box
            key={`${sectionIndex}`}
            pad="20px 0"
            margin="0 0 20px 0"
            style={{ border: borderValue, borderRadius: Theme.PrimaryRadius }}
          >
            <Box pad="20px" display="flex" style={{ borderBottom: borderValue }}>
              <Box pad="5px 0 0 0">
                <Input
                  label="Section Title"
                  placeholder="Enter section title..."
                  value={section?.title}
                  onChange={(e) => handleSectionTitle({ e, sectionIndex })}
                  style={{ minWidth: '250px' }}
                />
              </Box>
              <Box margin="0 0 0 auto" display="flex" style={{ alignItems: 'center' }}>
                <Button
                  color={Theme.PrimaryRed}
                  fontColor={Theme.PrimaryRed}
                  pale
                  style={{ margin: `0 10px 0 auto` }}
                  onClick={() => handleSectionDelete(sectionIndex)}
                >
                  <i className="saf-trash" style={{ fontSize: '16px' }} /> Section
                </Button>
                {collapseList[sectionIndex] ? (
                  <span
                    onClick={() => removeCollapse(sectionIndex)}
                    style={{
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      padding: '0 10px',
                      marginLeft: '10px',
                    }}
                  >
                    Expand
                  </span>
                ) : (
                  <span
                    onClick={() => addCollapse(sectionIndex)}
                    style={{
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      padding: '0 10px',
                      marginLeft: '10px',
                    }}
                  >
                    Collapse
                  </span>
                )}
              </Box>
            </Box>
            {!collapseList[sectionIndex] && (
              <Box>
                {section?.questions?.map((question, questionIndex) => {
                  const optionsCount = question?.options?.length ?? 0;
                  const activeTab = getActiveTab(question?.question_type);
                  return (
                    <Box
                      key={`${sectionIndex}-${questionIndex}-${activeTab}`}
                      pad="20px"
                      display="flex"
                      style={{ borderBottom: borderValue }}
                    >
                      <Box pad="20px 0 0 0">
                        <Input
                          label={`Question ${questionIndex + 1}`}
                          placeholder="Enter question title..."
                          value={question?.text}
                          onChange={(e) =>
                            handleQuestionText({ e, sectionIndex, questionIndex, field: 'text' })
                          }
                          style={{ minWidth: '300px' }}
                        />
                        <Spacer />
                        <Input
                          placeholder="Enter Description here..."
                          style={{ border: 0, borderBottom: borderValue }}
                          value={question?.description}
                          onChange={(e) =>
                            handleQuestionText({
                              e,
                              sectionIndex,
                              questionIndex,
                              field: 'description',
                            })
                          }
                        />
                        <Box pad="10px 0">
                          <Tabs
                            padContent="10px 0 0 0"
                            style={{ position: 'relative' }}
                            activeTab={activeTab}
                          >
                            <Box
                              label="Data Source"
                              tabClick={() =>
                                handleQuestionType({
                                  value: 'DATA_SOURCE',
                                  questionIndex,
                                  sectionIndex,
                                  field: 'question_type',
                                })
                              }
                              persist={false}
                            >
                              <Box
                                style={{ border: borderValue, borderRadius: Theme.PrimaryRadius }}
                              >
                                <Box
                                  pad="20px 10px"
                                  style={{
                                    background: `${Theme.PrimaryBorderColor}40`,
                                  }}
                                >
                                  <Text bold> Data Source</Text>
                                  <Spacer />
                                  <Text> Select from the available data plug-ins</Text>
                                </Box>
                                <Select
                                  block
                                  options={dataSourceOptions?.map((item) => ({
                                    label: item?.replace('_', ' '),
                                    value: item,
                                  }))}
                                  placeholder="Select a data source..."
                                  value={
                                    question?.data_source_type
                                      ? {
                                          label: question?.data_source_type?.replace('_', ' '),
                                          value: question?.data_source_type,
                                        }
                                      : null
                                  }
                                  onChange={(value) =>
                                    handleQuestionType({
                                      value: value?.value,
                                      sectionIndex,
                                      questionIndex,
                                      field: 'data_source_type',
                                    })
                                  }
                                />
                              </Box>
                            </Box>
                            <Box
                              label="Manual Options"
                              tabClick={() =>
                                handleQuestionType({
                                  value: 'OPTIONS',
                                  questionIndex,
                                  sectionIndex,
                                  field: 'question_type',
                                })
                              }
                              persist={false}
                            >
                              <Text bold>Options</Text>
                              <Spacer />

                              {question?.options?.map((option, optionIndex) => {
                                return (
                                  <Box
                                    key={`${sectionIndex}-${questionIndex}-${optionIndex}`}
                                    pad="10px 0"
                                    display="flex"
                                    style={{ alignItems: 'center', gap: '5px' }}
                                  >
                                    <div className="drag-icon">
                                      <i className="saf-braille"></i>
                                    </div>
                                    <Box>
                                      <Input
                                        placeholder={`Option ${optionIndex + 1}`}
                                        block
                                        value={option?.text}
                                        onChange={(e) =>
                                          handleOptionText({
                                            e,
                                            sectionIndex,
                                            questionIndex,
                                            optionIndex,
                                            field: 'text',
                                          })
                                        }
                                        style={{ minWidth: '250px' }}
                                      />
                                    </Box>
                                    <span
                                      style={{
                                        color: Theme.PrimaryRed,
                                        cursor: 'pointer',
                                      }}
                                      onClick={() =>
                                        handleOptionDelete({
                                          sectionIndex,
                                          questionIndex,
                                          optionIndex,
                                        })
                                      }
                                    >
                                      <i className="saf-trash" style={{ fontSize: '24px' }} />
                                    </span>
                                    {optionsCount === optionIndex + 1 && (
                                      <Button
                                        pale
                                        color={Theme.PrimaryFontColor}
                                        fontColor={Theme.PrimaryFontColor}
                                        onClick={() => addOption({ sectionIndex, questionIndex })}
                                      >
                                        <i className="saf-add" /> Option
                                      </Button>
                                    )}
                                  </Box>
                                );
                              })}
                              {optionsCount === 0 && (
                                <Button
                                  pale
                                  color={Theme.PrimaryFontColor}
                                  fontColor={Theme.PrimaryFontColor}
                                  onClick={() => addOption({ sectionIndex, questionIndex })}
                                >
                                  <i className="saf-add" /> Option
                                </Button>
                              )}
                            </Box>
                            <Box
                              label="Note"
                              tabClick={() =>
                                handleQuestionType({
                                  value: 'NOTE',
                                  questionIndex,
                                  sectionIndex,
                                  field: 'question_type',
                                })
                              }
                              persist={false}
                            >
                              <Box
                                style={{ border: borderValue, borderRadius: Theme.PrimaryRadius }}
                              >
                                <Box
                                  pad="20px 10px"
                                  style={{
                                    background: `${Theme.PrimaryBorderColor}40`,
                                  }}
                                >
                                  <Text bold> Note Source</Text>
                                  <Spacer />
                                  <Text>
                                    A large text area would be provided for the teacher to answer
                                    the above question title.
                                  </Text>
                                </Box>
                              </Box>
                            </Box>
                            <Box
                              label="Combined Options"
                              tabClick={() =>
                                handleQuestionType({
                                  value: 'OPTIONS_WITH_COMMENTS',
                                  questionIndex,
                                  sectionIndex,
                                  field: 'question_type',
                                })
                              }
                              persist={false}
                            >
                              <Text bold>Options</Text>
                              <Spacer />

                              {question?.options?.map((option, optionIndex) => {
                                return (
                                  <Box
                                    key={`${sectionIndex}-${questionIndex}-${optionIndex}`}
                                    pad="10px 0"
                                    display="flex"
                                    style={{ alignItems: 'center', gap: '5px' }}
                                  >
                                    <div className="drag-icon">
                                      <i className="saf-braille"></i>
                                    </div>
                                    <Box>
                                      <Input
                                        placeholder="Option 1"
                                        block
                                        value={option?.text}
                                        onChange={(e) =>
                                          handleOptionText({
                                            e,
                                            sectionIndex,
                                            questionIndex,
                                            optionIndex,
                                            field: 'text',
                                          })
                                        }
                                        style={{ minWidth: '250px' }}
                                      />
                                      {option?.description ? (
                                        <Box pad="5px 0 0 0">
                                          <Input
                                            placeholder="Enter Description here..."
                                            style={{
                                              border: 0,
                                              borderBottom: borderValue,
                                              width: '100%',
                                            }}
                                            value={option?.description}
                                            onChange={(e) =>
                                              handleOptionText({
                                                e,
                                                sectionIndex,
                                                questionIndex,
                                                optionIndex,
                                                field: 'description',
                                              })
                                            }
                                          />
                                        </Box>
                                      ) : null}
                                    </Box>
                                    <span
                                      style={{
                                        color: option?.description
                                          ? Theme.PrimaryFontColor
                                          : Theme.PrimaryBlue,
                                        cursor: 'pointer',
                                        margin: '0 10px',
                                        textDecoration: 'underline',
                                      }}
                                      onClick={() =>
                                        handleOptionText({
                                          e: {
                                            target: {
                                              value: option?.description
                                                ? ''
                                                : 'Sample description...',
                                            },
                                            stopPropagation: () => {},
                                          },
                                          sectionIndex,
                                          questionIndex,
                                          optionIndex,
                                          field: 'description',
                                        })
                                      }
                                    >
                                      {option?.description ? 'Remove' : 'Add'} description
                                    </span>
                                    <span
                                      style={{
                                        color: Theme.PrimaryRed,
                                        cursor: 'pointer',
                                      }}
                                      onClick={() =>
                                        handleOptionDelete({
                                          sectionIndex,
                                          questionIndex,
                                          optionIndex,
                                        })
                                      }
                                    >
                                      <i className="saf-trash" style={{ fontSize: '24px' }} />
                                    </span>
                                    {optionsCount === optionIndex + 1 && (
                                      <Button
                                        pale
                                        color={Theme.PrimaryFontColor}
                                        fontColor={Theme.PrimaryFontColor}
                                        onClick={() => addOption({ sectionIndex, questionIndex })}
                                      >
                                        <i className="saf-add" /> Option
                                      </Button>
                                    )}
                                  </Box>
                                );
                              })}
                              {optionsCount === 0 && (
                                <Button
                                  pale
                                  color={Theme.PrimaryFontColor}
                                  fontColor={Theme.PrimaryFontColor}
                                  onClick={() => addOption({ sectionIndex, questionIndex })}
                                >
                                  <i className="saf-add" /> Option
                                </Button>
                              )}
                            </Box>
                          </Tabs>
                        </Box>
                      </Box>
                      <Box margin="0 0 0 auto" display="flex">
                        <Button
                          color={Theme.PrimaryRed}
                          fontColor={Theme.PrimaryRed}
                          pale
                          style={{ margin: `0 0 0 auto` }}
                          onClick={() => handleQuestionDelete({ sectionIndex, questionIndex })}
                        >
                          <i className="saf-trash" style={{ fontSize: '16px' }} /> Question
                        </Button>
                      </Box>
                    </Box>
                  );
                })}
                <Box pad="10px 20px" style={{ textAlign: 'left' }}>
                  <Button
                    pale
                    color="#000"
                    fontColor="#000"
                    onClick={() => addQuestion(sectionIndex)}
                  >
                    <i className="saf-add" style={{ fontSize: '24px' }} /> Add Question
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        );
      })}
      <Box pad="10px 0" style={{ textAlign: 'center' }}>
        <Button color="#000000" clear onClick={() => addSection()}>
          Add Section
        </Button>
      </Box>
    </Box>
  );
};

export default AcademicProfileConfig;
