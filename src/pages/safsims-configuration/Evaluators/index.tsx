import { Box, Button, DropDown, Input, Loader, Table } from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import EmptyState from 'assets/empty_paper.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import { EvaluatorRoleDto } from 'generated';
import { Fragment, useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { useWindowSize } from 'utils/useWindowSize/useWindowSize';
import useEvaluator from './hooks/useEvaluator';
import AddRoleModal from './modal/AddRoleModal';

const columns = ['Role Name', 'Description'];

const Evaluators = () => {
  const {
    roles,
    isLoadingRoles,
    onCreateEvaluatorRole,
    onEditEvaluatorRole,
    onDeleteEvaluatorRole,
  } = useEvaluator();
  const { width } = useWindowSize();
  const [isOpenAddRoleModal, setIsOpenAddRoleModal] = useState<boolean>(false);
  const [isDeleteModal, setIsDeleteModal] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<string>('');
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editDate, setEditData] = useState<EvaluatorRoleDto>();
  const [filteredRoles, setFilteredRoles] = useState<EvaluatorRoleDto[]>([]);
  const [filterText, setFilterText] = useState<string>('');
  const [debouncedFilterText] = useDebounce(filterText, 300);

  const handleFilterEvaluatorRoles = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation();
    const text = (event.target as HTMLInputElement).value;
    setFilterText(text);
  };

  const handleIsOpenAddRoleModal = () => {
    setIsOpenAddRoleModal((isOpen) => !isOpen);
    setIsEdit(false);
  };

  const handleIsDeleteModal = () => {
    setIsDeleteModal((isOpen) => !isOpen);
  };

  const handleEditEvaluatorRole = (data: EvaluatorRoleDto) => {
    setIsOpenAddRoleModal(true);
    setIsEdit(true);
    setEditData(data);
  };

  const handleDeleteVocationalRole = (id?: string) => {
    setDeleteId(id!);
    setIsDeleteModal((isOpen) => !isOpen);
  };

  const handleMenu = (role: EvaluatorRoleDto) => {
    return [
      {
        onClick: () => handleEditEvaluatorRole(role),
        label: 'Edit role',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => handleDeleteVocationalRole(role.id),
        label: 'Delete role',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
      },
    ];
  };

  useEffect(() => {
    const text = debouncedFilterText.toLowerCase().toString();
    const filtered = roles.filter((role) => {
      const title = role.title?.toLowerCase().toString();
      const description = role.description?.toLowerCase().toString();
      return title?.includes(text) || description?.includes(text);
    });

    if (filtered.length || text.length) {
      setFilteredRoles(() => filtered);
    } else {
      setFilteredRoles(() => roles);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilterText]);

  useEffect(() => {
    setFilteredRoles(() => roles);
  }, [roles]);

  return (
    <Fragment>
      <Box margin="20px 0">
        <InforBubble
          // icon="saf-information"
          img={Chat}
          header="Explainer"
          info=" Apart from the form or class teacher, you can involve additional evaluators to give their thoughts on how a student is doing in terms of their behavior and overall character. Here, you can add Evaluators if they are assigned to the entire class."
        />
        {isLoadingRoles ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            {roles.length === 0 ? (
              <CustomEmptyState
                imgHeight="100px"
                image={EmptyState}
                title="No data found"
                info="No Evaluator role has been created, click the button below to get started"
                action={
                  <Box align="center">
                    <Button onClick={handleIsOpenAddRoleModal}>Add evaluator role</Button>
                  </Box>
                }
              />
            ) : (
              <Box pad="20px 0">
                <Box
                  display="flex"
                  style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}
                >
                  <Input
                    iconLeft="saf-search-normal"
                    placeholder="Search roles"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleFilterEvaluatorRoles(e)
                    }
                  />
                  <Button onClick={handleIsOpenAddRoleModal}>Add vocational role</Button>
                </Box>
                <Box>
                  <Table cellPad="10px 15px">
                    <table>
                      <thead>
                        <tr>
                          {columns &&
                            columns.map((item, index) => {
                              return <th key={index}>{item}</th>;
                            })}
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRoles.map((role, index) => {
                          return (
                            <tr key={index}>
                              <td>{role.title}</td>
                              <td style={{ width: '80%' }}>{role.description}</td>
                              <td>
                                <Box>
                                  <DropDown
                                    label={
                                      <Button
                                        color={Theme.PrimaryFade}
                                        fontColor={Theme.PrimaryGrey}
                                        pad="0 10px"
                                        icon={<i className="saf-more" />}
                                      />
                                    }
                                    menuAlign="bottom right"
                                    menuList={handleMenu(role)}
                                  />
                                </Box>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </Table>
                </Box>
              </Box>
            )}
          </>
        )}
      </Box>

      <AddRoleModal
        width={width && width <= 480 ? '95vw' : '35vw'}
        isOpen={isOpenAddRoleModal}
        isEdit={isEdit}
        editData={editDate}
        onClose={handleIsOpenAddRoleModal}
        createEvaluatorRole={onCreateEvaluatorRole}
        editEvaluatorRole={onEditEvaluatorRole}
      />

      <DeleteModal
        isOpen={isDeleteModal}
        onClose={handleIsDeleteModal}
        title="Delete Evaluator Roles"
        description="This action will delete the evaluator role"
        isLoading={buttonLoading}
        onDelete={() => {
          setButtonLoading(true);
          onDeleteEvaluatorRole(deleteId, () => {
            setButtonLoading(false);
            setIsDeleteModal(false);
          });
        }}
      />
    </Fragment>
  );
};

export default Evaluators;
