import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Input,
  Loader,
  PageTitle,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import moment from 'moment';
import { useEffect, useState } from 'react';

import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';

import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';

import {
  createReportTemplateStart,
  deleteReportTemplateStart,
  fetchReportTemplateStart,
} from 'redux/report-template/actions';

import {
  selectButtonLoading,
  selectIsLoading,
  selectListOfReportTemplates,
} from 'redux/report-template/selectors';

import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import DeleteTemplateModal from './deleteTemplateModal';
import DuplicateTemplateModal from './duplicateTemplateModal';
import useUploadAsposeTemplate from './hooks/useUploadAsposeTemplate';
import UploadAsposeTemplateModal from './uploadAsposeTemplateModal';

const columns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
  },
  {
    title: 'Template Class',
    dataIndex: 'template_class',
    key: 'template_class',
  },
  {
    title: 'Template Type',
    dataIndex: 'template_type',
    key: 'template_type',
  },

  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },

  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const ReportTemplate = ({
  listOfReportTemplates,
  fetchReportTemplate,
  deleteReportTemplate,
  buttonLoading,
  isLoading,
  duplicateTemplate,
}) => {
  const [templateData, setTemplateData] = useState({});
  const [deleteModal, setDeleteModal] = useState(false);
  const [duplicateModal, setDuplicateModal] = useState(false);
  const [asposeModal, setAsposeModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);

  const { loading, uploadAsposeTemplate } = useUploadAsposeTemplate();

  const [paginationParams, setPaginationParams] = useState({
    offset: 0,
    limit: 10,
  });

  useEffect(() => {
    fetchReportTemplate(paginationParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if ((isDeleting || isDuplicating) && !buttonLoading) {
      fetchReportTemplate(paginationParams);
      setIsDeleting(false);
      setIsDuplicating(false);
    }
  }, [buttonLoading, isDeleting, isDuplicating, fetchReportTemplate, paginationParams]);

  type DataType = {
    name: string;
    description: string;
    date_created: string;
    id: string;
    template_type: string;
    url: string;
    aspose: boolean;
  };
  const data: DataType[] = listOfReportTemplates?.content?.map(
    (item: {
      name: string;
      date_created: string;
      id: string;
      template_type: string;
      description: string;
      url: string;
      aspose: boolean;
    }) => {
      return {
        name: item.name,
        description: item.description,
        date_created: item.date_created,
        id: item.id,
        template_type: item.template_type,
        aspose: item.aspose,
        url: item.url,
      };
    },
  );

  const handleDelete = (id: string) => {
    const template: any = data.find((item) => item.id === id);
    setTemplateData(template);
    setDeleteModal(true);
  };

  const handleDuplicate = (id: string) => {
    const template: any = listOfReportTemplates?.content?.find((item) => item.id === id);
    setTemplateData(template);
    setDuplicateModal(true);
  };

  const handleMenu = (id: string, aspose: boolean, url?: string) => {
    let menuList;

    if (!aspose) {
      menuList = [
        {
          onClick: () => window.open(`/report-templates?id=${id}`, '_blank'),
          label: 'Edit Template',
          iconLeft: 'saf-edit-2',
        },
        {
          onClick: () => {
            handleDuplicate(id);
          },
          label: 'Duplicate Template',
          iconLeft: 'saf-document-copy',
        },
      ];
    } else {
      menuList = [
        {
          onClick: () => window.open(url, '_blank'),
          label: 'Download Template',
          iconLeft: 'saf-download',
        },
      ];
    }
    return [
      ...menuList,
      {
        onClick: () => {
          handleDelete(id);
        },
        label: 'Delete Template',
        iconLeft: 'saf-trash',
      },
    ];
  };

  const handleCreateMenu = () => {
    return [
      {
        onClick: () => window.open('/report-templates', '_blank'),
        label: 'Custom builder',
        iconLeft: 'saf-3d-rotate',
      },
      {
        onClick: () => {
          setAsposeModal(!asposeModal);
        },
        label: 'Upload aspose template',
        iconLeft: 'saf-document-upload',
      },
    ];
  };

  const handleSuccessfulDuplicate = () => {
    setDuplicateModal(false);
  };

  const handleSuccessfulDelete = () => {
    setDeleteModal(false);
  };

  const handleDeleteTemplate = (id: string) => {
    setIsDeleting(true);
    deleteReportTemplate(id, handleSuccessfulDelete());
  };

  const handleDuplicateTemplate = (id: string) => {
    setIsDeleting(true);
    duplicateTemplate(templateData, handleSuccessfulDuplicate());
  };

  const pageOptions = [
    { value: 10, label: '10 Rows' },
    { value: 20, label: '20 Rows' },
    { value: 50, label: '50 Rows' },
  ];

  return (
    <Wrapper
      render={(handlePagination, changePageSize, search, currentPage, pageSize) => {
        return (
          <Box pad="30px 36px">
            <PageTitle>
              <Text size={Theme.H6}>Report Template</Text>
            </PageTitle>
            <BreadCrumbs
              links={[{ path: `/configurations`, text: 'Configurations' }]}
              last={`Report Template`}
            />
            <Spacer space={30} />
            <Box margin="0 0 18px 0">
              <Box
                align="right"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: 'space-between',
                }}
              >
                <Input
                  placeholder="search report"
                  name="search"
                  onKeyUp={(e) => search(e, fetchReportTemplate)}
                />
                <DropDown
                  label={
                    <Button iconRight={<i className="flexibull-angle-down" />}>
                      Create Template
                    </Button>
                  }
                  menuAlign="bottom right"
                  menuList={handleCreateMenu()}
                  style={{ textAlign: 'left' }}
                />
              </Box>
              {isLoading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <>
                  {data?.length > 0 ? (
                    <Table striped cellPad="12px 15px">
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
                          {data.map((item) => (
                            <tr key={item.id}>
                              <td key="staff" data-label="name">
                                {item.name}
                              </td>
                              <td data-label={'description'}>Description</td>
                              <td data-label={'template_class'}>
                                <i
                                  style={{ fontSize: '16px' }}
                                  className={item.aspose ? 'saf-document-upload' : 'saf-3d-rotate'}
                                />{' '}
                                {item.aspose ? 'Aspose' : 'Custom'}
                              </td>
                              <td data-label={'template_type'}>{item.template_type}</td>

                              <td data-label={'date_created'}>
                                {moment(item.date_created).format('YYYY-MM-DD')}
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
                                  menuList={handleMenu(item.id, item.aspose, item.url)}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <Box pad="20px">
                        <FlexiPagination
                          pageCounts={pageOptions}
                          itemsDisplayed
                          total={listOfReportTemplates?.total_elements}
                          pageSize={pageSize}
                          onChange={(page) => handlePagination(page, fetchReportTemplate)}
                          changePageSize={(pageSize) =>
                            changePageSize(pageSize, fetchReportTemplate)
                          }
                          current={currentPage}
                        />
                      </Box>
                    </Table>
                  ) : (
                    <CustomEmptyState
                      image={EmptyFolder}
                      title="There are currently no records."
                      action={
                        <Box align="center">
                          <DropDown
                            label={
                              <Button iconRight={<i className="flexibull-angle-down" />}>
                                Create Template
                              </Button>
                            }
                            menuAlign="bottom right"
                            menuList={handleCreateMenu()}
                          />
                        </Box>
                      }
                    />
                  )}
                </>
              )}
            </Box>
            <DeleteTemplateModal
              deleteTemplate={handleDeleteTemplate}
              templateData={templateData}
              open={deleteModal}
              close={() => setDeleteModal(false)}
              buttonLoading={buttonLoading}
            />
            <DuplicateTemplateModal
              duplicateTemplate={handleDuplicateTemplate}
              templateData={templateData}
              open={duplicateModal}
              close={() => setDuplicateModal(false)}
              buttonLoading={buttonLoading}
            />
            {asposeModal && (
              <UploadAsposeTemplateModal
                open={asposeModal}
                onClose={() => setAsposeModal(!asposeModal)}
                documentUpload={(data, name) =>
                  uploadAsposeTemplate(data, name, () => {
                    setAsposeModal(!asposeModal);
                    fetchReportTemplate();
                  })
                }
                isLoading={loading}
              />
            )}
          </Box>
        );
      }}
    />
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  listOfReportTemplates: selectListOfReportTemplates,
  buttonLoading: selectButtonLoading,
});

const mapDispatchToProps = (dispatch: any) => ({
  fetchReportTemplate: (data) => dispatch(fetchReportTemplateStart(data)),
  deleteReportTemplate: (id: string, callback: () => void) =>
    dispatch(deleteReportTemplateStart(id, callback)),
  duplicateTemplate: (data: any, callback: () => void) =>
    dispatch(createReportTemplateStart(data, callback)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ReportTemplate);
