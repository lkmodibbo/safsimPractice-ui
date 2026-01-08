import {
  Box,
  Button,
  Datepicker,
  Grid,
  Input,
  Notify,
  PageTitle,
  Select,
  Spacer,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import Empty_Paper from 'assets/empty_paper.svg';
import Paper from 'assets/paper.svg';
import BreadCrumbs from 'components/breadcrumb';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import usePermissions from 'general-hooks/usePermissions';
import { ExamDto, PaperDto } from 'generated';
import useExamDelete from 'pages/cbt/hooks/exam/useExamDelete';
import useExamPut from 'pages/cbt/hooks/exam/useExamPut';
import usePaperDelete from 'pages/cbt/hooks/exam/usePaperDelete';
import { IOptionParam } from 'pages/cbt/hooks/questions/useQuestionCreate';
import { useEffect, useMemo, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentStaffClassView } from 'redux/users/selectors';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import { returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import AddPaperModal from '../../modals/addPaperModal';
import useExamCreate from './../../hooks/exam/useExamCreate';
import InstructionList from './../../modals/components/instructionList';

interface IProps {
  examToEdit?: ExamDto;
  editCallback?: () => void;
}

export const ExamComponent = (props: IProps) => {
  const { examToEdit, editCallback } = props;

  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const isAdmin = isSuperAdmin || isSchoolAdmin;

  const { isCreatingExam, createExam, examId, newExam } = useExamCreate();
  const { isUpdatingExam, updateExam } = useExamPut();
  const { isDeletingExam, deleteExam } = useExamDelete();
  const { isDeletingPaper, deletePaper } = usePaperDelete();

  const examInstructions = examToEdit?.instruction
    ? examToEdit?.instruction?.data?.map((item) => {
        return {
          id: uuidv4(),
          text: item,
        };
      })
    : [{ id: uuidv4() }];
  const [instructions, setInstructions] = useState<IOptionParam[]>(
    examInstructions || [{ id: uuidv4() }],
  );

  const navigate = useNavigate();

  const [isDelete, setIsDelete] = useState<boolean>(false);
  const [isDeletePaper, setIsDeletePaper] = useState<boolean>(false);

  const [exam, setExam] = useState<ExamDto | undefined>(examToEdit);

  useEffect(() => {
    if (newExam) {
      setExam(newExam);
    }
  }, [newExam]);

  const [papers, setPapers] = useState<PaperDto[]>(exam?.papers || []);

  const addNewPaper = (paper: PaperDto) => {
    setPapers((prev) => [paper, ...prev]);
  };

  const updatePaper = (paper: PaperDto) => {
    const newList = returnUpdatedList(paper, papers, 'id');
    setPapers([...newList]);
  };

  const deletePaperFromState = (id: string) => {
    setPapers((prev) => prev.filter((paper) => paper.id !== id));
  };

  const [addPaperModal, setAddPaperModal] = useState(false);

  const { loadingClassLevels, classLevels } = useClassLevelsFetch();
  const [activePaper, setActivePaper] = useState<PaperDto | undefined>();
  const [paperToDelete, setPaperToDelete] = useState<PaperDto | undefined>();

  const defaultSelectedLevel = exam
    ? { label: exam.class_level!.short_name!, value: exam!.class_level!.id! }
    : null;

  const defaultDate = exam ? [exam.start_date, exam.end_date] : '';
  const [dateDataRange, setDateDataRange] = useState<any>(defaultDate);

  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>(defaultSelectedLevel);
  const [examName, setExamName] = useState<string>(exam?.name || '');
  const [question_shuffle, setQuestionShuffle] = useState<string>(
    exam ? (exam?.question_shuffle ? 'enable' : 'disable') : 'enable',
  );
  const [option_shuffle, setOptionShuffle] = useState<string>(
    exam ? (exam?.option_shuffle ? 'enable' : 'disable') : 'enable',
  );

  const handleCreateExam = () => {
    const instructionsData = instructions.map((item) => item.text);

    if (instructionsData.some((item) => item === undefined)) {
      Notify('Please add list of instructions', { status: 'error' });
      return;
    }

    const data: any = {
      class_level_id: selectedLevel?.value,
      end_date: dateDataRange[1],
      name: examName,
      instruction: {
        data: instructionsData,
      },
      option_shuffle: option_shuffle === 'enable' ? true : false,
      question_shuffle: question_shuffle === 'enable' ? true : false,
      start_date: dateDataRange[0],
    };
    // eslint-disable-next-line prettier/prettier
    if (exam) {
      data.id = exam.id;
      updateExam({ updatePaperRequest: data, callback: editCallback });
    } else {
      createExam(data);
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

  const modiPapersList = useMemo(() => {
    const list = papers.filter(
      (paper) =>
        (staffVisibleClasses
          ?.find((x) => x?.class_level === selectedLevel?.value)
          ?.subjects?.find((s) => s?.subject_id === paper?.subject?.id)?.subject_id
          ? true
          : false) || isAdmin,
    );
    return list;
  }, [isAdmin, papers, selectedLevel?.value, staffVisibleClasses]);

  const { checkPermission } = usePermissions();

  const cbtExamCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.CBT_EXAM_CREATE),
    [checkPermission],
  );

  const cbtExamEdit_P = useMemo(() => checkPermission(PRIVILEGES.CBT_EXAM_EDIT), [checkPermission]);

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>{exam ? 'Edit Exam' : 'Save Exam'}</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/cbt?activeTab=1`, text: 'CBT' }]}
        last={exam ? 'Edit Exam' : 'Create Exam'}
      />

      <Box
        pad="42px"
        margin="50px 0 0"
        background="#FFF"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.PrimaryRadius,
        }}
      >
        <Tabs activeTab={0} padContent="35px 0 0 0">
          <Box label="Exam" persist={false}>
            <Grid default="auto max-content" alignItems="center">
              <Box>
                <Text bold size="18px">
                  Examination Details
                </Text>
              </Box>

              <PermissionChecker permission={cbtExamCreate_P || cbtExamEdit_P}>
                <Box>
                  <Button
                    onClick={handleCreateExam}
                    progress={isCreatingExam || isUpdatingExam}
                    disabled={!examName || !selectedLevel || !dateDataRange}
                    color={Theme.PrimaryGreen}
                    fontColor="#fff"
                  >
                    {exam ? 'Save Changes' : 'Create Exam'}
                  </Button>
                  {exam && (
                    <Button
                      spaceLeft
                      onClick={() => setIsDelete(true)}
                      progress={isCreatingExam}
                      disabled={!examName || !selectedLevel || !dateDataRange}
                      color={Theme.PrimaryRed}
                      fontColor="#fff"
                    >
                      Delete Exam
                    </Button>
                  )}
                </Box>
              </PermissionChecker>
            </Grid>

            <Box>
              <Input
                placeholder="e.g Final year examination for ss2"
                width="366px"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                label={
                  <Text size="10px" color={Theme.PrimaryGrey}>
                    Name
                  </Text>
                }
                spaceTop="50px"
                disabled={!cbtExamCreate_P || !cbtExamEdit_P}
              />
            </Box>

            <Box>
              <Grid
                default="max-content max-content auto max-content max-content"
                alignItems="center"
                gap="20px"
              >
                <Box>
                  <Datepicker
                    range
                    block
                    label={
                      <Text size="10px" color={Theme.PrimaryGrey}>
                        Start date / End date
                      </Text>
                    }
                    onChange={(val) => setDateDataRange(val)}
                    value={dateDataRange}
                    minDate={new Date()}
                    spaceTop="50px"
                    style={{ width: '375px' }}
                    disabled={!cbtExamCreate_P || !cbtExamEdit_P}
                  />
                </Box>
                <Box>
                  <Select
                    placeholder="Select class"
                    label={
                      <Text size="10px" color={Theme.PrimaryGrey}>
                        Assign Class
                      </Text>
                    }
                    value={selectedLevel}
                    disable={papers?.length || !cbtExamCreate_P || !cbtExamEdit_P}
                    onChange={(e) => setSelectedLevel(e)}
                    options={classLevels.map((level) => ({
                      label: level.short_name,
                      value: level.id,
                    }))}
                    spaceTop="50px"
                  />
                </Box>
                <Box />
                {/* <Box margin="30px 0 0">
                  <Text uppercase block bold size="10px" color={Theme.PrimaryGrey}>
                    Question shuffle mode
                  </Text>
                  <Box>
                    <RadioButton
                      onClick={() => setQuestionShuffle('enable')}
                      checked={question_shuffle === 'enable' ? true : false}
                      name="question_shuffle"
                      thickness="1px"
                      size="20px"
                      label={<Text size="12px">Enable</Text>}
                    />
                    <RadioButton
                      onClick={() => setQuestionShuffle('disable')}
                      checked={question_shuffle === 'disable' ? true : false}
                      name="question_shuffle"
                      thickness="1px"
                      size="20px"
                      label={<Text size="12px">Disable</Text>}
                    />
                  </Box>
                </Box> */}
                {/* <Box margin="30px 0 0">
                  <Text uppercase block bold size="10px" color={Theme.PrimaryGrey}>
                    Option shuffle mode
                  </Text>
                  <Box>
                    <RadioButton
                      onClick={() => setOptionShuffle('enable')}
                      checked={option_shuffle === 'enable' ? true : false}
                      name="option_shuffle"
                      thickness="1px"
                      size="20px"
                      label={<Text size="12px">Enable</Text>}
                    />
                    <RadioButton
                      onClick={() => setOptionShuffle('disable')}
                      checked={option_shuffle === 'disable' ? true : false}
                      name="option_shuffle"
                      thickness="1px"
                      size="20px"
                      label={<Text size="12px">Disable</Text>}
                    />
                  </Box>
                </Box> */}
              </Grid>
            </Box>

            <Box
              margin="20px 0"
              pad="10px 0"
              style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              {modiPapersList?.length ? (
                <Box pad="20px 0">
                  <Box margin="0 0 20px" width="100%" align="right">
                    <Button onClick={() => setAddPaperModal(!addPaperModal)}> Add paper </Button>
                  </Box>
                  <Grid default="1fr 1fr 1fr 1fr" gap="25px">
                    {modiPapersList?.map((elem) => (
                      <Box
                        margin="0 0 15px 0"
                        display="flex"
                        style={{
                          border: `1px solid ${Theme.PrimaryBorderColor}`,
                          borderRadius: Theme.SecondaryRadius,
                          alignItems: 'center',
                        }}
                      >
                        <Box
                          pad="30px"
                          background={Theme.PrimaryBackground}
                          style={{
                            borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                            borderRadius: `${Theme.SecondaryRadius} 0 0 ${Theme.SecondaryRadius}`,
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setActivePaper(elem);
                            setAddPaperModal(true);
                          }}
                        >
                          <img src={Paper} height="60px" style={{ margin: 'auto' }} />
                        </Box>

                        <Box>
                          <Box pad="15px">
                            <Text
                              block
                              bold
                              size="14px"
                              style={{
                                cursor: 'pointer',
                              }}
                              onClick={() => {
                                setActivePaper(elem);
                                setAddPaperModal(true);
                              }}
                            >
                              {elem.name}
                            </Text>
                            {/* <Spacer /> */}
                            <Text block color={Theme.PrimaryGrey}>
                              {elem.questions?.length} Approved Questions
                            </Text>
                            <Spacer />
                            <Text
                              style={{
                                cursor: 'pointer',
                              }}
                              block
                              color={Theme.PrimaryRed}
                              onClick={() => {
                                setPaperToDelete(elem);
                                setIsDeletePaper(true);
                              }}
                            >
                              Delete
                            </Text>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </Grid>
                </Box>
              ) : (
                <CustomEmptyState
                  image={Empty_Paper}
                  title="Nohting to see here"
                  info="There’s currently no paper added, click the button below to get started"
                  action={
                    <Button
                      onClick={() => setAddPaperModal(!addPaperModal)}
                      disabled={!examId && !exam}
                    >
                      Add paper
                    </Button>
                  }
                />
              )}
            </Box>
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
                iconLeft={<i className="saf-add" />}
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
      {exam && (
        <>
          <AddPaperModal
            classLevelId={exam.class_level!.id!}
            open={addPaperModal}
            close={() => {
              setActivePaper(undefined);
              setAddPaperModal(false);
            }}
            examId={exam.id!}
            addNewPaper={addNewPaper}
            updatePaper={updatePaper}
            paper={activePaper}
            examEndDate={exam.end_date}
          />

          <DeleteModal
            isOpen={isDelete}
            onClose={() => setIsDelete(!isDelete)}
            title="Delete Exam"
            description="This action will delete the exam from the system"
            isLoading={isDeletingExam}
            onDelete={() =>
              deleteExam({
                examId: exam.id!,
                callback: () => navigate(`/cbt?activeTab=${1}`),
              })
            }
          />

          {paperToDelete && (
            <DeleteModal
              isOpen={isDeletePaper}
              onClose={() => {
                setPaperToDelete(undefined);
                setIsDeletePaper(!isDeletePaper);
              }}
              title="Delete Paper"
              description="This action will delete the paper from the exam"
              isLoading={isDeletingPaper}
              onDelete={() =>
                deletePaper({
                  paperId: paperToDelete.id!,
                  callback: () => {
                    deletePaperFromState(paperToDelete.id!);
                    setActivePaper(undefined);
                    setIsDeletePaper(false);
                  },
                })
              }
            />
          )}
        </>
      )}
    </Box>
  );
};

const CreateExams = () => {
  return <ExamComponent />;
};

export default CreateExams;
