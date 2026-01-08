import { Box, Button, DropDown, Grid, PageTitle, Table, Tag, Text } from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { Fragment, useMemo } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import {
  createTermDefinitionStart,
  deleteTermDefinitionStart,
  editTermDefinitionStart,
  handleAddTermModalAction,
  handleDeleteTermModalAction,
  handleEditTermAction,
  handleTermDataAction,
} from 'redux/configuration/actions';
import {
  selectButtonLoading,
  selectDataToEdit,
  selectDeleteTermModal,
  selectEditTerm,
  selectaddTermModal,
} from 'redux/configuration/selector';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import AddTerm from './modal/addTerm';
import DeleteTerm from './modal/deleteTerm';

const columns = [
  {
    title: 'S/N',
    dataIndex: 's/n',
    key: 'index',
  },
  {
    title: 'Term',
    dataIndex: 'term',
    key: 'term',
  },
  {
    title: 'Term Definition',
    dataIndex: 'term_def',
    key: 'term_def',
  },
  {
    title: 'Includes',
    dataIndex: 'includes',
    key: 'includes',
  },
  {
    title: 'Default',
    dataIndex: 'default',
    key: 'default',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin-bottom: 20px;
`;

export interface ITermDefinitionItem {
  id: string;
  name: string;
  definition_order: number;
  term_definition: {
    definition_order: number;
    id: string;
    description: string;
  };
}

interface IProps {
  termDefinitionList: ITermDefinitionItem[];
  createTermDefinition: (data: any) => void;
  addTermModal: boolean;
  handleTermModal: (data: any) => void;
  buttonLoading: boolean;
  editTerm: boolean;
  handleEditTerm: (data: any) => void;
  editTermDefinition: (data: any) => void;
  handleTermData: (data: ITermDefinitionItem) => void;
  dataToEdit: any;
  deleteTerm: (id: string) => void;
  deleteTermModal: boolean;
  handleDeleteTermModal: (data: any) => void;
}

const Term = ({
  termDefinitionList,
  createTermDefinition,
  addTermModal,
  handleTermModal,
  buttonLoading,
  editTerm,
  handleEditTerm,
  editTermDefinition,
  handleTermData,
  dataToEdit,
  deleteTerm,
  deleteTermModal,
  handleDeleteTermModal,
}: IProps) => {
  const { checkPermission } = usePermissions();

  const termCreate_P = useMemo(() => checkPermission(PRIVILEGES.TERM_CREATE), [checkPermission]);
  const termUpdate_P = useMemo(() => checkPermission(PRIVILEGES.TERM_UPDATE), [checkPermission]);
  const termDelete_P = useMemo(() => checkPermission(PRIVILEGES.TERM_DELETE), [checkPermission]);

  const handleMenu = (tid: string) => {
    const term = ListOfDefinedTerms?.find(({ id }) => id === tid);
    return [
      {
        label: 'Edit Term Name',
        iconLeft: 'saf-edit-2',
        onClick: () => {
          handleEdit(tid);
        },
        show: false,
        privilege: termUpdate_P,
      },
      {
        label: 'Delete Term',
        iconLeft: 'saf-trash',
        onClick: () => {
          handleDelete(tid);
        },
        show: (term?.definition_order || 0) >= 1 && (term?.definition_order || 0) <= 3,
        privilege: termDelete_P,
      },
    ].filter(({ show }) => !show);
  };

  const ListOfDefinedTerms = termDefinitionList?.map((item) => {
    const { definition_order, id, name } = item;
    return {
      id,
      definition_order: definition_order,
      name,
      default: 'Default',
    };
  });

  const handleEdit = (id: string) => {
    const termInfo = termDefinitionList?.filter((elem) => {
      return id === elem.id;
    })[0];
    handleEditTerm(true);
    handleTermData(termInfo);
  };

  const handleDelete = (id: string) => {
    const termInfo = termDefinitionList?.find((elem) => id === elem.id);
    handleDeleteTermModal(true);
    handleTermData(termInfo!);
  };

  return (
    <Box>
      <PageTitle>
        <Text bold title="Sessions & Terms" size={Theme.H6}>
          Sessions & Terms
        </Text>
      </PageTitle>

      <Box margin="0 0 10px 0">
        <Grid default="auto max-content" sm="auto max-content" alignItems="center">
          <Box>
            <Text size={Theme.H6}>Default Terms</Text>
          </Box>
          <PermissionChecker permission={termCreate_P}>
            <Box>
              <Button onClick={() => handleTermModal(!addTermModal)}>Add Term</Button>
            </Box>
          </PermissionChecker>
        </Grid>
      </Box>

      <Box pad="10px 0">
        <Media query="(max-width: 480px)">
          {(matches) => {
            return matches ? (
              <Fragment>
                {ListOfDefinedTerms &&
                  ListOfDefinedTerms.map((elem, index) => {
                    const id = elem.id;
                    return (
                      <ProfileCard>
                        <Box
                          style={{
                            position: 'absolute',
                            top: '15px',
                            right: '15px',
                          }}
                        >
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
                            menuList={handleMenu(id)}
                          />
                        </Box>
                        <Box pad="15px">
                          <Text size={Theme.Paragraph}>{elem.name}</Text>
                        </Box>
                        <Box pad="5px 15px 15px">
                          <Box>
                            <Tag
                              color={Theme.PrimaryGrey}
                              style={{
                                border: 'none',
                                borderRadius: Theme.SecondaryRadius,
                                margin: '5px 5px 5px 0',
                              }}
                            >
                              <Text size={Theme.small} color={Theme.PrimaryFontColor}>
                                <b>Term Order:</b> {elem.definition_order}
                              </Text>
                            </Tag>
                            <Tag
                              color={Theme.PrimaryGrey}
                              style={{
                                border: 'none',
                                borderRadius: Theme.SecondaryRadius,
                                margin: '5px 5px 5px 0',
                              }}
                            >
                              <Text size={Theme.small} color={Theme.PrimaryFontColor}>
                                <b>Includes:</b> All
                              </Text>
                            </Tag>
                            <Tag
                              color={Theme.PrimaryGrey}
                              style={{
                                border: 'none',
                                borderRadius: Theme.SecondaryRadius,
                                margin: '5px 5px 5px 0',
                              }}
                            >
                              <Text size={Theme.small} color={Theme.PrimaryFontColor}>
                                <b>Default:</b>{' '}
                                {elem.definition_order >= 1 && elem.definition_order <= 3
                                  ? 'System Default'
                                  : 'Custom'}
                              </Text>
                            </Tag>
                          </Box>
                        </Box>
                      </ProfileCard>
                    );
                  })}
              </Fragment>
            ) : (
              <Table striped cellPad="12px 15px" style={{ paddingBottom: '0px' }}>
                <table>
                  <thead>
                    <tr>
                      {columns &&
                        columns.map((elem, index) => {
                          return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                        })}
                    </tr>
                  </thead>
                  <tbody>
                    {ListOfDefinedTerms &&
                      ListOfDefinedTerms.map((elem, index) => {
                        const id = elem.id;
                        return (
                          <tr key={index}>
                            <td key="id">{index + 1}</td>
                            <td key="term">{elem.name}</td>
                            <td key="term_def">{elem.definition_order}</td>
                            <td key="includes">All</td>
                            <td key="default">
                              {elem.definition_order >= 1 && elem.definition_order <= 3
                                ? 'System Default'
                                : 'Custom'}
                            </td>
                            <td key="action" data-label="action">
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
                                menuList={handleMenu(id)}
                              />
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </Table>
            );
          }}
        </Media>
      </Box>

      <AddTerm
        open={addTermModal}
        close={() => handleTermModal(false)}
        createTerm={createTermDefinition}
        modal={addTermModal}
        loading={buttonLoading}
        edit={editTerm}
        termData={dataToEdit}
        editTerm={editTermDefinition}
        allTerms={ListOfDefinedTerms}
      />
      <DeleteTerm
        open={deleteTermModal}
        close={() => handleDeleteTermModal(false)}
        deleteTerm={() => deleteTerm(dataToEdit.id)}
        isLoading={buttonLoading}
        termData={dataToEdit}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  addTermModal: selectaddTermModal,
  editTerm: selectEditTerm,
  dataToEdit: selectDataToEdit,
  deleteTermModal: selectDeleteTermModal,
});

const mapDispatchToProps = (dispatch) => ({
  createTermDefinition: (data) => dispatch(createTermDefinitionStart(data)),
  handleTermModal: (addTermModal) => dispatch(handleAddTermModalAction(addTermModal)),
  handleEditTerm: (editTerm) => dispatch(handleEditTermAction(editTerm)),
  editTermDefinition: (data) => dispatch(editTermDefinitionStart(data)),
  handleTermData: (data) => dispatch(handleTermDataAction(data)),
  deleteTerm: (id) => dispatch(deleteTermDefinitionStart(id)),
  handleDeleteTermModal: (deleteTermModal) =>
    dispatch(handleDeleteTermModalAction(deleteTermModal)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Term);
