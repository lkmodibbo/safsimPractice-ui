import { Box, Button, Grid, Input, Loader } from '@flexisaf/flexibull2';
import EmptyState from 'assets/empty_paper.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { ClassArmEvaluatorDto, ClassInformationDto } from 'generated';
import { lighten } from 'polished';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { useWindowSize } from 'utils/useWindowSize/useWindowSize';
import EvaluatorBubble from './component/EvaluatorBubble';
import useAssigneEvaluatorRole from './hooks/useAssigneEvaluatorRole';
import AssignEvaluatorRole from './modal/AssignEvaluatorRole';

type EvaluatorsDto = {
  evaluator_role_id: string;
  staff_id: string;
};

const EvaluatorRoleAssignment = ({ classInfo }: { classInfo: ClassInformationDto }) => {
  const { width } = useWindowSize();
  const {
    evaluators,
    staffs,
    roles,
    isLoading,
    getAllAssignedEvaluators,
    onAssignEvaluatorRole,
    onEditAssignEvaluatorRole,
    onDeleteAssignedEvaluatorRole,
  } = useAssigneEvaluatorRole();
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isDeleteModal, setIsDeleteModal] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editData, setEditData] = useState<ClassArmEvaluatorDto | null>(null);
  const [filteredEvaluators, setFilteredEvaluators] = useState<ClassArmEvaluatorDto[]>([]);
  const [filterText, setFilterText] = useState<string>('');
  const [debouncedFilterText] = useDebounce(filterText, 300);

  const [evaluatorDetail, setEvaluatorDetail] = useState<ClassArmEvaluatorDto>({});

  const fetchAllEvaluators = useCallback(() => {
    const payload = {
      armId: classInfo?.arm?.id as string,
      classLevelId: classInfo?.class_level?.id as string,
      termId: classInfo?.term?.term_id as string,
    };
    if (payload?.armId && payload?.classLevelId && payload?.termId) {
      getAllAssignedEvaluators(payload);
    }
  }, [
    classInfo?.arm?.id,
    classInfo?.class_level?.id,
    classInfo?.term?.term_id,
    getAllAssignedEvaluators,
  ]);

  useEffect(() => {
    // Fetch All Evaluators in the class
    fetchAllEvaluators();
  }, [fetchAllEvaluators]);

  const handleFilterEvaluatorRoles = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation();
    const text = (event.target as HTMLInputElement).value;
    setFilterText(text);
  };

  const handleIsOpen = () => {
    setIsOpen((isOpen) => !isOpen);
    setIsEdit(false);
  };

  const handleIsDeleteModal = () => {
    setIsDeleteModal((isOpen) => !isOpen);
  };

  const handleDeleteAssignedEvaluatorRole = (data: ClassArmEvaluatorDto) => {
    setEvaluatorDetail(data);
    setIsDeleteModal((isOpen) => !isOpen);
  };

  const handleEditRole = (data: ClassArmEvaluatorDto) => {
    setEditData(data);
    setIsEdit(true);
    setIsOpen(true);
  };

  const handleRemoveEvaluator = () => {
    setButtonLoading(true);
    const removePayload = {
      armId: classInfo?.arm?.id as string,
      classLevelId: classInfo?.class_level?.id as string,
      termId: classInfo?.term?.term_id as string,
      staffId: evaluatorDetail?.staff_id as string,
      evaluatorRoleId: evaluatorDetail?.evaluator_role_id as string,
    };

    const callback = () => {
      setButtonLoading(false);
      setIsDeleteModal(false);
      fetchAllEvaluators();
    };
    onDeleteAssignedEvaluatorRole(removePayload, callback);
  };

  useEffect(() => {
    const text = debouncedFilterText.toLowerCase().toString();
    const filtered = evaluators.filter((evaluator) => {
      const role = evaluator?.evaluator_role?.toLowerCase().toString();
      const name = evaluator?.full_name?.toLowerCase().toString();
      return role?.includes(text) || name?.includes(text);
    });

    if (filtered.length || text.length) {
      setFilteredEvaluators(() => filtered);
    } else {
      setFilteredEvaluators(() => evaluators);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilterText]);

  useEffect(() => {
    setFilteredEvaluators(() => evaluators);
  }, [evaluators]);

  return (
    <Fragment>
      {isLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          {evaluators.length == 0 ? (
            <CustomEmptyState
              imgHeight="100px"
              image={EmptyState}
              title="No data found"
              info="No evaluator been added to this class, click the button below to get started"
              action={
                <Box align="center">
                  <Button onClick={handleIsOpen}>Add evaluator</Button>
                </Box>
              }
            />
          ) : (
            <Box pad="10px 10px">
              <Box
                display="flex"
                margin="0 0 30px"
                style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}
              >
                <Input
                  iconLeft="saf-search-normal"
                  placeholder="Search evaluator"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleFilterEvaluatorRoles(e)
                  }
                />
                <Button onClick={handleIsOpen}>Add vocational role</Button>
              </Box>
              <Grid default="repeat(4, 1fr)" lr="repeat(3, 1fr)" gap="30px">
                {filteredEvaluators?.map((item, index) => {
                  return (
                    <EvaluatorBubble
                      key={index}
                      name={item.full_name}
                      role={item.evaluator_role}
                      src={item?.profile_url}
                      actionButtons={
                        <Box style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                          <Button
                            iconLeft={<i className="saf-edit-2"></i>}
                            fontColor={Theme.PrimaryColor}
                            color={lighten(0.5, Theme.PrimaryColor)}
                            onClick={() =>
                              handleEditRole({
                                evaluator_role_id: item.evaluator_role_id,
                                staff_id: item.staff_id,
                              })
                            }
                          >
                            Edit
                          </Button>
                          <Button
                            iconLeft={<i className="saf-trash"></i>}
                            fontColor={Theme.PrimaryRed}
                            color={lighten(0.5, Theme.PrimaryRed)}
                            onClick={() => handleDeleteAssignedEvaluatorRole(item)}
                          >
                            Delete
                          </Button>
                        </Box>
                      }
                      style={{ backgroundColor: Theme.PrimaryWhite }}
                    />
                  );
                })}
              </Grid>
            </Box>
          )}
        </>
      )}
      <AssignEvaluatorRole
        width={width && width <= 480 ? '95vw' : '45vw'}
        isOpen={isOpen}
        staffs={staffs}
        roles={roles}
        isEdit={isEdit}
        editData={editData}
        onClose={() => {
          handleIsOpen();
          fetchAllEvaluators();
        }}
        assignEvaluatorRole={onAssignEvaluatorRole}
        editAssignedEvaluatorRole={onEditAssignEvaluatorRole}
        classInfo={classInfo}
      />

      <DeleteModal
        isOpen={isDeleteModal}
        onClose={handleIsDeleteModal}
        title="Remove Assigned Evaluator"
        description={`This action will remove ${evaluatorDetail?.full_name} from the evaluator role of ${evaluatorDetail?.evaluator_role} in class ${evaluatorDetail?.class_information?.class_level?.name} ${evaluatorDetail?.class_information?.arm?.name}`}
        isLoading={buttonLoading}
        onDelete={() => handleRemoveEvaluator()}
      />
    </Fragment>
  );
};

export default EvaluatorRoleAssignment;
