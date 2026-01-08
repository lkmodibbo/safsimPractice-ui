import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { SunTextEditor } from 'components/Editor/SunEditor';
import ImageUploader from 'components/ImageUploader/ImageUploader';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { QuestionDto, SubjectDto } from 'generated';
import parse from 'html-react-parser';
import { ISubject } from 'pages/safsims-configuration/classArmProfile/interface';
import { useEffect, useMemo, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { SelectOptionType } from 'utils/types';
import { returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import useQuestionCreate, {
  IOptionParam,
  IQuestionParam,
} from '../hooks/questions/useQuestionCreate';
import useQuestionPut from '../hooks/questions/useQuestionPut';
import { SubjectAccessListDto } from '../tabs/questionBank';
import OptionItem from './components/optionItem';
import PreviewOptionItem from './components/previewOptionItem';

type Props = {
  open: boolean;
  close: () => void;
  subject?: ISubject | SubjectDto;
  level?: SelectOptionType;
  subjects: SubjectDto[];
  question?: QuestionDto;
  callback?: () => void;
  keepDefaults?: boolean;
  subjectAccessList?: SubjectAccessListDto[];
  isAdmin?: boolean;
};

const CreateQuestion = ({
  open,
  close,
  subject,
  subjects,
  level,
  question,
  callback,
  keepDefaults,
  subjectAccessList,
  isAdmin,
}: Props) => {
  const [preview, setPreview] = useState<boolean>(false);
  const { loadingClassLevels, classLevels } = useClassLevelsFetch();
  const [image, setImage] = useState<File | null>(null);
  const { isCreatingQuestion, createQuestion } = useQuestionCreate();
  const { isUpdatingQuestion, updateQuestion } = useQuestionPut();
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>();
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  const [text, setText] = useState<string>(question?.text || '');
  const [options, setOptions] = useState<IOptionParam[]>(question?.options || [{ id: uuidv4() }]);
  const [correctOption, setCorrectOption] = useState<IOptionParam | undefined>(
    question?.options?.find((option) => option.correct),
  );
  const [hasImage, setHasImage] = useState<boolean>(!!question?.image || false);
  const [previewImage, setPreviewImage] = useState('');

  useEffect(() => {
    if (level) {
      setSelectedLevel(level);
    }
    if (subject) {
      setSelectedSubject({
        label: subject.subject_name!,
        value: subject.id,
      });
    }
  }, [level, subject]);

  const deleteOption = (id: string) => {
    setOptions(options.filter((option) => option.id !== id));
    if (id === correctOption?.id) {
      setCorrectOption(undefined);
    }
  };
  const addNewOption = () => {
    setOptions([...options, { id: uuidv4() }]);
  };
  const editOption = (option: IOptionParam) => {
    const newList = returnUpdatedList(option, options, 'id');
    setOptions([...newList] as IOptionParam[]);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(options);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setOptions(items);
  };

  const reset = () => {
    if (!keepDefaults) {
      setSelectedLevel(null);
      setSelectedSubject(null);
    }
    if (!question) {
      setOptions([{ id: uuidv4() }]);
      setText('');
      setHasImage(false);
      setImage(null);
    }
    setPreview(false);
  };

  const onClose = () => {
    reset();
    close();
  };

  const onCreateQuestion = (callback: () => void) => {
    const questionParam: IQuestionParam = {
      subject_id: selectedSubject!.value,
      class_level_id: selectedLevel!.value,
      text,
      question_type: 'MULTIPLE_CHOICE',
      topic_id: null,
      options: options.map((option) => ({
        text: option.text,
        correct: option.id === correctOption?.id,
      })),
    };
    createQuestion({ questionParam, image, callback });
  };

  const onUpdateQuestion = (callback: () => void) => {
    if (question) {
      question.text = text;
      question.subject = subjects?.find((subject) => subject.id === selectedSubject?.value);
      question.options = options.map((option) => ({
        text: option.text,
        correct: option.id === correctOption?.id,
        question_id: question.id,
      }));
      updateQuestion({ questionParam: question, image, callback });
    }
  };

  const modiLeveList = useMemo(() => {
    if (isAdmin) {
      return classLevels.map((level) => ({
        label: level.short_name,
        value: level.id,
      }));
    } else {
      if (selectedSubject?.value) {
        setSelectedLevel(null);
        return subjectAccessList
          ?.find((x) => x?.subject_id === selectedSubject?.value)
          ?.classLevelList?.map((item) => ({
            label: item.classLevelName,
            value: item.classLevelId,
          }));
      } else {
        return [];
      }
    }
  }, [classLevels, isAdmin, selectedSubject?.value, subjectAccessList]);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="949px">
        {!preview ? (
          <>
            <ModalClose onClick={onClose}>&times;</ModalClose>
            <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box pad="24px 34px">
                <Text bold block size="14px">
                  Create Question
                </Text>
                <Grid default="1fr 1fr 1fr">
                  <Select
                    placeholder="Select subject"
                    label={
                      <Text size="10px" style={{ letterSpacing: '1px' }}>
                        subject
                      </Text>
                    }
                    value={selectedSubject}
                    onChange={(value) => setSelectedSubject(value)}
                    options={subjects.map((subject) => ({
                      label: subject.subject_name,
                      value: subject.id,
                    }))}
                    height={34}
                    width={286}
                    spaceTop="60px"
                    style={{ zIndex: '200' }}
                  />
                  <Select
                    placeholder="Select class"
                    label={
                      <Text size="10px" style={{ letterSpacing: '1px' }}>
                        class
                      </Text>
                    }
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e)}
                    options={modiLeveList}
                    height={34}
                    width={286}
                    spaceTop="60px"
                    style={{ zIndex: '200' }}
                  />
                </Grid>
              </Box>
            </Box>
            <Box pad="24px 34px">
              <Spacer space={20} />

              <Text uppercase bold size="10px" style={{ letterSpacing: '1px' }}>
                question
              </Text>
              <Spacer space={8} />
              <Box style={{ width: '100%', background: '#FFFFFF' }}>
                <SunTextEditor value={text} onChange={(newValue) => setText(newValue)} />
              </Box>
              <Spacer space={20} />
              {!hasImage ? (
                <Button
                  onClick={() => setHasImage(true)}
                  color={Theme.PrimaryColor}
                  fontColor="#fff"
                >
                  Add Image
                </Button>
              ) : (
                <>
                  <Text uppercase bold size="10px" style={{ letterSpacing: '1px' }}>
                    image
                  </Text>
                  <Box align="center">
                    <ImageUploader
                      mini
                      onChange={(file) => setImage(file)}
                      imageName="question_image"
                      closeOnCrop
                      placeholder={question?.image || previewImage}
                      // setPreviewImage={setPreviewImage}
                    />
                  </Box>
                  <Box
                    display="flex"
                    style={{
                      width: '100%',
                      justifyContent: 'center',
                      marginTop: '5px',
                    }}
                  >
                    <Button
                      onClick={() => {
                        setHasImage(false);
                        setImage(null);
                      }}
                      color={Theme.PrimaryRed}
                      fontColor="#fff"
                    >
                      {question?.image ? 'Delete' : 'Cancel'}
                    </Button>
                  </Box>
                </>
              )}
            </Box>

            <Box pad="0 34px" margin="10px 0">
              <Text uppercase bold size="10px" style={{ letterSpacing: '1px' }}>
                Options
              </Text>
              <Spacer space={8} />

              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="droppable">
                  {(provided) => {
                    return (
                      <div {...provided.droppableProps} ref={provided.innerRef}>
                        {options.map((option, index) => {
                          return (
                            <Draggable key={option.id} draggableId={option.id} index={index}>
                              {(provided, snapshot) => {
                                return (
                                  <OptionItem
                                    provided={provided}
                                    snapshot={snapshot}
                                    option={option}
                                    editOption={editOption}
                                    deleteOption={deleteOption}
                                    disableDelete={options.length < 2}
                                    setCorrectOption={() => setCorrectOption(option)}
                                    isCorrectOption={correctOption?.id === option.id}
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
                iconLeft={<i className="saf-add-circle" style={{ fontSize: '18px' }} />}
                spaceLeft="18px"
                style={{ marginTop: '15px', marginBottom: '15px' }}
                onClick={addNewOption}
              >
                <Text>Add option</Text>
              </Button>
            </Box>
          </>
        ) : (
          <>
            <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box pad="24px 34px">
                <Text bold block size="14px" style={{ marginBottom: '20px' }}>
                  Create Question
                </Text>
                <Grid default="1fr 1fr 1fr">
                  <Box>
                    <Box>
                      <Text size="14px" bold>
                        Subject
                      </Text>
                    </Box>
                    {!subject ? (
                      <Text size="12px" style={{ letterSpacing: '1px' }}>
                        {selectedSubject?.label}
                      </Text>
                    ) : (
                      <Text size="12px" style={{ letterSpacing: '1px' }}>
                        {subject.subject_name}
                      </Text>
                    )}
                  </Box>
                  {/* <Select
                placeholder="Select subject topic"
                label={
                  <Text size="10px" style={{ letterSpacing: '1px' }}>
                    topic
                  </Text>
                }
                height={34}
                width={286}
                spaceTop="60px"
              /> */}
                  <Box>
                    <Box>
                      <Text size="14px" bold>
                        Class level
                      </Text>
                    </Box>
                    <Text size="12px">{selectedLevel?.label}</Text>
                  </Box>
                </Grid>
              </Box>
            </Box>
            <Box pad="24px 34px">
              {/* <Select
            placeholder="Select subject"
            label={
              <Text size="10px" style={{ letterSpacing: '1px' }}>
                question type
              </Text>
            }
            height={34}
            width={286}
            spaceTop="15px"
          /> */}
              <Spacer space={20} />

              <Text bold size="14px" style={{ letterSpacing: '1px' }}>
                Question
              </Text>
              <Spacer space={8} />
              <Box style={{ width: '100%' }}>{parse(text)}</Box>
            </Box>
            {hasImage && previewImage && (
              <Box pad="24px 34px">
                <Spacer space={20} />
                <Text bold size="14px" style={{ letterSpacing: '1px' }}>
                  Image
                </Text>
                <Spacer space={8} />
                <Box style={{ width: '100%' }}>
                  <img src={previewImage || question?.image} alt="bannerImage" />
                </Box>
              </Box>
            )}
            <Box pad="0 34px" margin="10px 0">
              <Text bold size="14px" style={{ letterSpacing: '1px' }}>
                Options
              </Text>
              <Spacer space={8} />
              {options.map((option) => (
                <PreviewOptionItem
                  key={option.id}
                  option={option}
                  isCorrectOption={correctOption?.id === option.id}
                />
              ))}
            </Box>
          </>
        )}
        <ModalFooter>
          <Box pad="24px 34px">
            <Grid default="max-content auto max-content max-content">
              {!preview ? (
                <Box />
              ) : (
                <Button pale color="rgba(0, 0, 0, 0)" onClick={() => setPreview(!preview)}>
                  <Text>Back</Text>
                </Button>
              )}
              <Box />
              {!preview ? (
                <>
                  <Button onClick={onClose} pale color={Theme.PrimaryGrey}>
                    <Text color={Theme.PrimaryGrey}>Cancel</Text>
                  </Button>
                  <Button
                    onClick={() => {
                      if (correctOption) {
                        setPreview(!preview);
                      } else Notify('Please indicate the correct option.', { status: 'error' });
                    }}
                    color={Theme.PrimaryColor}
                    disabled={
                      (!selectedSubject && !subject) ||
                      !selectedLevel ||
                      !!options.find((x) => !x.text) ||
                      options.length < 2
                    }
                  >
                    <Text>Preview</Text>
                  </Button>
                </>
              ) : (
                <>
                  {!question && (
                    <Button
                      progress={isCreatingQuestion}
                      onClick={() => {
                        onCreateQuestion(() => {
                          reset();
                          callback?.();
                        });
                      }}
                      pale
                      color={Theme.PrimaryGrey}
                    >
                      <Text color={Theme.PrimaryGrey}>Add and Create Another</Text>
                    </Button>
                  )}
                  <Button
                    progress={isCreatingQuestion || isUpdatingQuestion}
                    onClick={() => {
                      if (question) {
                        onUpdateQuestion(() => {
                          callback?.();
                          onClose();
                        });
                      } else {
                        onCreateQuestion(() => {
                          onClose();
                          callback?.();
                        });
                      }
                    }}
                    color={Theme.PrimaryColor}
                  >
                    <Text>{question ? 'Save Edit' : 'Add Question'}</Text>
                  </Button>
                </>
              )}
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default CreateQuestion;
