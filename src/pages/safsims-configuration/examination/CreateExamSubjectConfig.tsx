import {
  Box,
  Button,
  Grid,
  Input,
  Loader,
  Notify,
  PageTitle,
  Select,
  Spacer,
  Tabs,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { CreateMadrasaExamRequest, UpdateMadrasaExamRequest } from 'generated';
import { useNavigate, useParams } from 'react-router-dom';
import { SelectOptionType } from 'utils/types';
import { getUrlParam } from 'utils/utils';
import useExaminationConfig from './hooks/useExaminationConfig';

type ExamOptionDto = {
  id?: string;
  order: number;
  title: string;
};

type ExamQuestionDto = {
  id?: string;
  title: string;
  description?: string;
  order?: number;
  type: 'OPTIONS' | 'NOTE' | 'SINGLE_INPUT';
  option?: ExamOptionDto[];
};

type ExamSectionDto = {
  id?: string;
  title: string;
  order: number;
  question: ExamQuestionDto[];
};

const CreateExamSubjectConfig = ({ editMode }: { editMode?: boolean }) => {
  const history = useNavigate();

  const { subjectId, examId } = useParams();
  const subjectName = getUrlParam('name');

  // ######   S T A R T  : C L A S S   L E V E L    L O G I C
  const { classLevels } = useClassLevelsFetch();
  // ######   E N D  : C L A S S   L E V E L    L O G I C

  const [examName, setExamName] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<SelectOptionType[]>([]);

  const {
    loadingSave,
    postExamSubjectConfig,
    patchExamSubjectConfig,
    fetchExamSubjectConfig,
    loadingFetch,
  } = useExaminationConfig();

  // ######   S T A R T  : T E M P L A T E   L O G I C
  const [collapsedSections, setCollapsedSections] = useState<number[]>([]);

  const collapseSection = (sectionIndex: number) => {
    setCollapsedSections((prev) =>
      prev.includes(sectionIndex)
        ? prev.filter((i) => i !== sectionIndex)
        : [...prev, sectionIndex],
    );
  };

  const [templateList, setTemplateList] = useState<ExamSectionDto[]>([
    {
      title: 'Section 1',
      order: 1,
      question: [
        {
          title: 'Question 1',
          description: '',
          type: 'OPTIONS',
          order: 1,
          option: [
            {
              title: 'Option 1',
              order: 1,
            },
          ],
        },
      ],
    },
  ]);

  const onFetchExistingExam = useCallback(async () => {
    if (examId && editMode) {
      const { success, response } = await fetchExamSubjectConfig({ examId });

      if (success && response) {
        const newList: ExamSectionDto[] = (response.sections ?? [])
          .sort((a, b) => (a.section_order ?? 0) - (b.section_order ?? 0))
          .map((sec) => ({
            id: sec.id,
            title: sec.title ?? '',
            order: sec.section_order ?? 1,
            question: (sec.questions ?? [])
              .sort((a, b) => (a.question_order ?? 0) - (b.question_order ?? 0))
              .map((ques) => ({
                id: ques.id,
                title: ques.text ?? '',
                description: ques.description ?? '',
                type: ques.question_type ?? 'NOTE', // default to NOTE or adjust as needed
                order: ques.question_order ?? 1,
                option: (ques.options ?? [])
                  .sort((a, b) => (a.option_order ?? 0) - (b.option_order ?? 0))
                  .map((op) => ({
                    id: op.id,
                    title: op.text ?? '',
                    order: op.option_order ?? 1,
                  })),
              })),
          }));

        setTemplateList(newList);
        setExamName(response?.title ?? '');
        setSelectedLevels(() =>
          (response.class_levels ?? []).map((item) => ({
            label: item?.name ?? '',
            value: item?.class_level_id ?? '',
            extra: item,
          })),
        );
      }
    }
  }, [editMode, examId, fetchExamSubjectConfig]);

  useEffect(() => {
    onFetchExistingExam();
  }, [onFetchExistingExam]);

  function handleSectionTitle({
    e,
    sectionIndex,
  }: {
    e: ChangeEvent<HTMLInputElement>;
    sectionIndex: number;
  }) {
    e?.stopPropagation();
    setTemplateList((prev) => {
      const updated = [...prev];
      updated[sectionIndex].title = e?.target?.value;
      return updated;
    });
  }

  function addQuestion({ sectionIndex }: { sectionIndex: number }) {
    // Find the highest order among existing questions in the section
    let nextOrder = 1;
    setTemplateList((prev) => {
      const updated = [...prev];
      const questions = updated[sectionIndex].question;

      if (questions && questions.length > 0) {
        const maxOrder = Math.max(...questions.map((q) => q.order || 0));
        nextOrder = maxOrder + 1;
      }

      updated[sectionIndex].question.push({
        title: '',
        type: 'OPTIONS',
        order:
          nextOrder > updated[sectionIndex].question?.length
            ? nextOrder
            : updated[sectionIndex].question?.length + 1,
        option: [{ title: '', order: 1 }],
      });
      return updated;
    });
    return;
  }

  function handleQuestionTitle({
    e,
    sectionIndex,
    questionIndex,
  }: {
    e: ChangeEvent<HTMLInputElement>;
    sectionIndex: number;
    questionIndex: number;
  }) {
    e?.stopPropagation();
    setTemplateList((prev) => {
      const updated = [...prev];
      updated[sectionIndex].question[questionIndex].title = e?.target?.value;
      return updated;
    });
  }

  function handleQuestionType({
    sectionIndex,
    questionIndex,
    newType,
  }: {
    sectionIndex: number;
    questionIndex: number;
    newType: 'OPTIONS' | 'NOTE' | 'SINGLE_INPUT';
  }) {
    setTemplateList((prev) => {
      const updated = [...prev];
      const question = updated[sectionIndex].question[questionIndex];

      question.type = newType;

      // Reset fields based on type
      if (newType === 'OPTIONS') {
        question.option = [{ title: '', order: 1 }];
      } else {
        delete question.option;
      }

      return updated;
    });
  }

  function removeQuestion({
    sectionIndex,
    questionIndex,
  }: {
    sectionIndex: number;
    questionIndex: number;
  }) {
    setTemplateList((prev) => {
      const updated = [...prev];
      updated[sectionIndex].question.splice(questionIndex, 1);
      return updated;
    });
  }

  function handleOptionTitle({
    e,
    sectionIndex,
    questionIndex,
    optionIndex,
  }: {
    e: ChangeEvent<HTMLInputElement>;
    sectionIndex: number;
    questionIndex: number;
    optionIndex: number;
  }) {
    e?.stopPropagation();
    setTemplateList((prev) => {
      const updated = [...prev];
      updated[sectionIndex].question[questionIndex].option![optionIndex].title = e?.target?.value;
      return updated;
    });
  }

  function addOption({
    sectionIndex,
    questionIndex,
  }: {
    sectionIndex: number;
    questionIndex: number;
  }) {
    let nextOrder = 1;
    setTemplateList((prev) => {
      const updated = [...prev];
      const options = updated[sectionIndex].question[questionIndex].option!;
      // Find the highest existing order

      if (options && options.length > 0) {
        const maxOrder = Math.max(...options.map((opt) => opt.order || 0));
        nextOrder = maxOrder + 1;
      }

      options.push({
        title: '',
        order: nextOrder > options?.length ? nextOrder : options?.length + 1,
      });
      return updated;
    });
  }

  function removeOption({
    sectionIndex,
    questionIndex,
    optionIndex,
  }: {
    sectionIndex: number;
    questionIndex: number;
    optionIndex: number;
  }) {
    setTemplateList((prev) => {
      const updated = [...prev];
      updated[sectionIndex].question[questionIndex].option!.splice(optionIndex, 1);
      return updated;
    });
  }

  function addSection() {
    setTemplateList((prev) => [
      ...prev,
      {
        title: '',
        order: prev.length + 1,
        question: [
          {
            title: '',
            type: 'OPTIONS',
            order: 1,
            option: [{ title: '', order: 1 }],
          },
        ],
      },
    ]);
  }

  const removeSection = ({ sectionIndex }: { sectionIndex: number }) => {
    setTemplateList((prev) => prev.filter((_, index) => index !== sectionIndex));
  };
  // ######   E N D  : T E M P L A T E   L O G I C

  const onSubmit = async () => {
    if (!examName || selectedLevels.length === 0) {
      Notify('Please provide exam name and assign at least one class.', { status: 'info' });
      return;
    }

    if (!selectedLevels || selectedLevels.length < 1) {
      Notify('Please assign at least one class.', { status: 'info' });
      return;
    }

    // Validate all section titles and question titles
    const hasInvalidSectionTitle = templateList.some(
      (section) => !section.title || section.title.trim().length === 0,
    );
    const hasInvalidQuestionTitle = templateList.some((section) =>
      section.question.some((q) => !q.title || q.title.trim().length === 0),
    );

    // Validate option titles if question type is OPTIONS
    const hasInvalidOptionTitle = templateList.some((section) =>
      section.question.some(
        (q) =>
          q.type === 'OPTIONS' &&
          (q.option || []).some((op) => !op.title || op.title.trim().length === 0),
      ),
    );

    if (hasInvalidSectionTitle || hasInvalidQuestionTitle || hasInvalidOptionTitle) {
      Notify('All titles (section, question, and options) must be at least 1 character long.', {
        status: 'info',
      });
      return;
    }

    if (editMode) {
      const editPayload: UpdateMadrasaExamRequest = {
        title: examName,
        class_level_ids: selectedLevels.map((item: any) => item.value), // adjust this based on how `selectedLevels` is structured
        // order: 1, // or whatever order logic you want
        exam_id: examId as string,
        new_sections: templateList
          .filter((item) => !item?.id)
          .map((section, section_index) => ({
            title: section.title,
            order: section.order,
            questions: section.question.map((q, q_index) => ({
              text: q.title,
              description: q.description || '',
              order: q_index + 1,
              question_type: q.type,
              options:
                q.type === 'OPTIONS'
                  ? (q.option || []).map((op, op_index) => ({
                      text: op.title,
                      description: '',
                      order: op_index + 1,
                    }))
                  : [],
            })),
          })),
        updated_sections: templateList
          .filter((item) => item?.id)
          .map((section, section_index) => ({
            section_id: section?.id as string,
            title: section.title,
            order: section_index + 1,
            new_questions: section.question
              .filter((item) => !item.id)
              .map((q) => ({
                text: q.title,
                description: q.description || '',
                order: q.order ?? 1,
                question_type: q.type,
                options:
                  q.type === 'OPTIONS'
                    ? (q.option || []).map((op) => ({
                        text: op.title,
                        description: '',
                        order: op.order,
                      }))
                    : [],
              })),
            updated_questions: section.question
              .filter((item) => item.id)
              .map((q, q_index) => ({
                question_id: q.id as string,
                text: q.title,
                description: q.description || '',
                order: q_index + 1,
                question_type: q.type,
                new_options:
                  q.type === 'OPTIONS'
                    ? (q.option || [])
                        .filter((item) => !item.id)
                        .map((op) => ({
                          text: op.title,
                          description: '',
                          order: op.order,
                        }))
                    : [],
                updated_options:
                  q.type === 'OPTIONS'
                    ? (q.option || [])
                        .filter((item) => item.id)
                        .map((op, op_index) => ({
                          option_id: op.id as string,
                          text: op.title,
                          description: '',
                          order: op_index + 1,
                        }))
                    : [],
              })),
          })),
      };

      const editResponse = await patchExamSubjectConfig(editPayload);
      if (editResponse?.success) {
        history(`/configurations/examination/${subjectId}?name=${subjectName}`);
      }
    } else {
      const createPayload: CreateMadrasaExamRequest = {
        title: examName,
        subject_id: subjectId || '',
        class_level_ids: selectedLevels.map((item: any) => item.value), // adjust this based on how `selectedLevels` is structured
        sections: templateList.map((section) => ({
          title: section.title,
          order: section.order,
          questions: section.question.map((q) => ({
            text: q.title,
            description: q.description || '',
            order: q.order ?? 1,
            question_type: q.type,
            options:
              q.type === 'OPTIONS'
                ? (q.option || []).map((op) => ({
                    text: op.title,
                    description: '',
                    order: op.order,
                  }))
                : [],
          })),
        })),
      };

      const createResponse = await postExamSubjectConfig(createPayload);
      if (createResponse?.success) {
        history(`/configurations/examination/${subjectId}?name=${subjectName}`);
      }
    }
  };

  const getActiveTab = ({ sectionIndex, questionIndex }) => {
    switch (templateList[sectionIndex]?.question[questionIndex]?.type) {
      case 'OPTIONS':
        return 0;
      case 'NOTE':
        return 1;
      case 'SINGLE_INPUT':
        return 2;
      default:
        return 1;
    }
  };

  return (
    <div>
      <Box pad="20px 20px 40px">
        <PageTitle>
          <Text bold title="Class Arm Broadsheet" size={Theme.H6}>
            {`Examination Configuration`}
          </Text>
        </PageTitle>
        <Spacer space="20px" />
        <BreadCrumbs
          links={[
            { path: `/configurations/examination`, text: 'Exam Configuration' },
            {
              path: `/configurations/examination/${subjectId}?name=${subjectName}`,
              text: subjectName,
            },
          ]}
          last={editMode ? `Edit Exam` : `Create Exam`}
        />
        <Spacer space="20px" />

        {loadingFetch ? (
          <Box pad="10px 0" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <>
            <Box
              pad="28px 15px"
              style={{
                border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                borderRadius: Theme.SecondaryRadius,
              }}
            >
              <Box display="flex" pad="0 0 10px 0">
                <Box display="flex" style={{ alignItems: 'center' }}>
                  <div
                    style={{
                      padding: '5px',
                      border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                      margin: `0 10px 0 0`,
                      borderRadius: Theme.SecondaryRadius,
                    }}
                  >
                    <div
                      style={{
                        background: '#F3F4F6',
                        padding: '8px',
                        borderRadius: Theme.SecondaryRadius,
                      }}
                    >
                      <i className="saf-document-copy" style={{ fontSize: '24px' }} />
                    </div>
                  </div>
                  <span>
                    <Text block bold>
                      Exam Title
                    </Text>
                    <Text>Title of the exam and the classes assigned</Text>
                  </span>
                </Box>
                <Box margin="0 0 0 auto" style={{ alignItems: 'center' }}>
                  <Button
                    color="#FFF"
                    fontColor={Theme.PrimaryFontColor}
                    style={{ borderColor: Theme.PrimaryBorderColor }}
                    onClick={() =>
                      history(`/configurations/examination/${subjectId}?name=${subjectName}`)
                    }
                  >
                    Cancel
                  </Button>
                  <Button progress={loadingSave} onClick={() => onSubmit()}>
                    Save Exam
                  </Button>
                </Box>
              </Box>
              <Box pad="10px 0 0 0">
                <Grid default="1fr 1.5fr 1fr 1fr" gap="10px">
                  <Box pad="20px 0 10px 0">
                    <Input
                      type="text"
                      block
                      label="Exam Name"
                      placeholder="E.g Reading Iqra Book 1"
                      style={{ minWidth: '280px' }}
                      value={examName}
                      onChange={(e) => setExamName(e?.target?.value)}
                    />
                  </Box>
                  <Box pad="20px 0 10px 0">
                    <Select
                      block
                      label="Assigned Classes"
                      placeholder="Select Class..."
                      isMulti={true}
                      options={classLevels?.map((item) => ({
                        label: item?.name,
                        value: item?.id,
                        extra: item,
                      }))}
                      value={selectedLevels}
                      onChange={(value) => setSelectedLevels(value)}
                    />
                  </Box>
                </Grid>
              </Box>
            </Box>
            <Spacer space="20px" />
            <Box pad="10px 0">
              {templateList?.map((section, sectionIndex) => {
                const sectionLength = templateList.length;
                return (
                  <Box
                    style={{
                      border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                      borderRadius: Theme.SecondaryRadius,
                    }}
                    margin="10px 0"
                  >
                    <Box>
                      <Grid
                        default="280px auto"
                        style={{
                          padding: '30px 15px 20px 15px',
                          alignItems: 'center',
                          borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        }}
                      >
                        <Box pad="20px 0">
                          <Input
                            label={`Section ${sectionIndex + 1}`}
                            type="text"
                            placeholder="Enter Section title..."
                            block
                            value={section?.title}
                            onChange={(e) => handleSectionTitle({ e, sectionIndex })}
                          />
                        </Box>
                        <Box margin="5px 0 0 auto" display="flex" style={{ gap: '10px' }}>
                          {sectionLength > 1 && (
                            <Button
                              pale
                              color={Theme.PrimaryRed}
                              fontColor={Theme.PrimaryRed}
                              onClick={() => removeSection({ sectionIndex })}
                            >
                              Remove Section
                            </Button>
                          )}
                          <Button
                            color={'#FFF'}
                            fontColor={Theme.PrimaryFontColor}
                            onClick={() => collapseSection(sectionIndex)}
                          >
                            {collapsedSections.includes(sectionIndex) ? 'Expand' : 'Collapse'}
                          </Button>
                        </Box>
                      </Grid>

                      {!collapsedSections.includes(sectionIndex) && (
                        <>
                          {section?.question?.map((question, questionIndex) => {
                            const activeTab = getActiveTab({ sectionIndex, questionIndex });
                            const optionLength = question?.option?.length;

                            return (
                              <Box
                                key={`${sectionIndex}-${questionIndex}-${activeTab}`}
                                pad="30px 15px"
                                margin="0 0 0 20px"
                                style={{ borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}` }}
                              >
                                <Grid
                                  default="280px auto"
                                  style={{
                                    alignItems: 'center',
                                  }}
                                >
                                  <Box pad="20px 0 10px 0">
                                    <Input
                                      label={`Question ${questionIndex + 1}`}
                                      block
                                      type="text"
                                      placeholder="Enter Section title..."
                                      value={question?.title}
                                      onChange={(e) =>
                                        handleQuestionTitle({ e, sectionIndex, questionIndex })
                                      }
                                    />
                                  </Box>
                                  <Box margin="5px 0 0 auto">
                                    <Button
                                      color={'#F5C6D680'}
                                      fontColor={Theme.PrimaryRed}
                                      onClick={() =>
                                        removeQuestion({ sectionIndex, questionIndex })
                                      }
                                    >
                                      &times; Remove
                                    </Button>
                                  </Box>
                                </Grid>
                                <Box pad="10px 0">
                                  <Tabs
                                    activeTab={activeTab}
                                    padContent="10px 0 0 0"
                                    style={{ position: 'relative' }}
                                  >
                                    <Box
                                      label="Manual Options"
                                      tabClick={() =>
                                        handleQuestionType({
                                          sectionIndex,
                                          questionIndex,
                                          newType: 'OPTIONS',
                                        })
                                      }
                                      persist={false}
                                    >
                                      <Box pad="10px">
                                        <Text block bold size="12px">
                                          OPTIONS
                                        </Text>
                                        <Spacer space="10px" />
                                        <ul style={{ paddingLeft: 0 }}>
                                          {question?.option?.map((op, optionIndex) => {
                                            return (
                                              <li
                                                style={{
                                                  display: 'flex',
                                                  margin: '5px 0',
                                                  padding: '5px 0',
                                                  gap: '10px',
                                                  alignItems: 'center',
                                                }}
                                              >
                                                <i
                                                  className="saf-braille"
                                                  style={{ color: Theme.PrimaryBorderColor }}
                                                />{' '}
                                                <Input
                                                  type="text"
                                                  placeholder="Enter option name"
                                                  value={op?.title}
                                                  onChange={(e) =>
                                                    handleOptionTitle({
                                                      e,
                                                      sectionIndex,
                                                      questionIndex,
                                                      optionIndex,
                                                    })
                                                  }
                                                />{' '}
                                                {optionLength !== 1 && (
                                                  <Button
                                                    pale
                                                    color={Theme.PrimaryRed}
                                                    fontColor={Theme.PrimaryRed}
                                                    onClick={() =>
                                                      removeOption({
                                                        sectionIndex,
                                                        questionIndex,
                                                        optionIndex,
                                                      })
                                                    }
                                                  >
                                                    &times;
                                                  </Button>
                                                )}
                                                {optionLength === optionIndex + 1 && (
                                                  <Button
                                                    pale
                                                    color={Theme.PrimaryFontColor}
                                                    fontColor={Theme.PrimaryFontColor}
                                                    onClick={() =>
                                                      addOption({ sectionIndex, questionIndex })
                                                    }
                                                  >
                                                    <i className="saf-add" />
                                                  </Button>
                                                )}
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </Box>
                                    </Box>
                                    <Box
                                      label="Note"
                                      tabClick={() =>
                                        handleQuestionType({
                                          sectionIndex,
                                          questionIndex,
                                          newType: 'NOTE',
                                        })
                                      }
                                      persist={false}
                                    >
                                      <TextArea placeholder="Enter note..." disabled={true} />
                                    </Box>
                                    <Box
                                      label="Single Input"
                                      tabClick={() =>
                                        handleQuestionType({
                                          sectionIndex,
                                          questionIndex,
                                          newType: 'SINGLE_INPUT',
                                        })
                                      }
                                      persist={false}
                                    >
                                      <Input placeholder="Enter single input..." disabled={true} />
                                    </Box>
                                  </Tabs>
                                </Box>
                              </Box>
                            );
                          })}
                        </>
                      )}

                      <Box pad="30px 15px">
                        <Button
                          pale
                          color={Theme.PrimaryFontColor}
                          fontColor={Theme.PrimaryFontColor}
                          onClick={() => addQuestion({ sectionIndex })}
                        >
                          <i className="saf-add" /> Add Another Question
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                );
              })}

              <Box pad="20px 0" display="flex">
                <Button
                  color={'#000'}
                  fontColor={'#FFF'}
                  style={{ margin: 'auto' }}
                  onClick={() => addSection()}
                >
                  New Section
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </div>
  );
};

export default CreateExamSubjectConfig;
