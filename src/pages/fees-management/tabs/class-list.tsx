import {
  Box,
  Button,
  EmptyState,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Table,
} from '@flexisaf/flexibull2';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const CardView = styled.div`
  color: #727272;
`;

const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: 'Class Name',
    dataIndex: 'classname',
    key: 'classname',
  },
  {
    title: 'Class Code',
    dataIndex: 'class_code',
    key: 'class_code',
  },
  {
    title: 'Cost(₦)',
    dataIndex: 'cost',
    key: 'cost',
  },
  {
    title: 'Discount(₦)',
    dataIndex: 'discount',
    key: 'discount',
  },
  {
    title: 'Expected(₦)',
    dataIndex: 'expected',
    key: 'expected',
  },
  {
    title: 'Paid(₦)',
    dataIndex: 'paid',
    key: 'paid',
  },
  {
    title: 'Outstanding(₦)',
    dataIndex: 'outstanding',
    key: 'outstanding',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const ClassList = ({}) => {
  const [modal, setModal] = useState(false);
  const history = useNavigate();

  const pageOptions = [
    { value: 10, label: '10 Rows' },
    { value: 20, label: '20 Rows' },
    { value: 50, label: '50 Rows' },
  ];

  const data = [
    {
      id: 1,
      classname: 'Junior Secondary School 1',
      class_code: 'JSS 1',
      cost: '300,000.00',
      discount: '26,000.00',
      expected: '274,000.00',
      paid: '200,000.00',
      outstanding: '74,000.00',
    },
    {
      id: 2,
      classname: 'Junior Secondary School 2',
      class_code: 'JSS 2',
      cost: '300,000.00',
      discount: '26,000.00',
      expected: '274,000.00',
      paid: '200,000.00',
      outstanding: '74,000.00',
    },
  ];

  return (
    <Wrapper
      render={(
        handlePagination,
        changePageSize,
        search,
        currentPage,
        pageSize,
        filter,
        allFilters,
        removeTag,
      ) => {
        return (
          <Box>
            <Box margin="60px 0 18px 0">
              <Grid default="20% 10% 10% 10% 10% 39%">
                <Input name="search" placeholder="Search Student" />
                <Box>
                  <Select
                    block
                    placeholder="select session"
                    options={[
                      { label: 'Academic', value: 'ACADEMIC' },
                      { label: 'Non Academic', value: 'NON_ACADEMIC' },
                    ]}
                  />
                </Box>
                <Box>
                  <Select
                    block
                    placeholder="Select term"
                    options={[
                      { label: 'My value', value: 'My value' },
                      { label: 'My value2', value: 'My value2' },
                      { label: 'My value3', value: 'My value3' },
                    ]}
                  />
                </Box>
                <Box />
              </Grid>
            </Box>

            <Box>
              {false ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <Fragment>
                  {true ? (
                    <Fragment>
                      <Table naked hasShadow striped cellPad="12px 15px">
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
                            {data.map((elem: any, index) => {
                              const id = elem.id;
                              delete elem.id;

                              return (
                                <tr key={index}>
                                  <td key="id" data-label="id">
                                    {id}
                                  </td>
                                  {Object.keys(elem).map((entry, index) => {
                                    return (
                                      <td
                                        style={
                                          entry === 'outstanding' ? { color: Theme.PrimaryRed } : {}
                                        }
                                        scope="row"
                                        key={index}
                                        data-label={entry}
                                      >
                                        {elem[entry]}
                                      </td>
                                    );
                                  })}

                                  <td key="action" data-label="action">
                                    <Button
                                      pale
                                      onClick={() => history('/fees/student/ldjfksjdkfjs')}
                                      // pad="0 10px"
                                    >
                                      View
                                    </Button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        <Box pad="20px" margin="20px 0 0 0">
                          <FlexiPagination
                            pageCounts={pageOptions}
                            itemsDisplayed
                            total={10}
                            pageSize={pageSize}
                            onChange={(page) => handlePagination(page)}
                            changePageSize={(pageSize) => changePageSize(pageSize)}
                            current={currentPage}
                          />
                        </Box>
                      </Table>
                    </Fragment>
                  ) : (
                    <EmptyState
                      type="users"
                      title="There are currently no records."
                      action={
                        <Box align="center">
                          <Button
                            width={200}
                            spaceRight
                            // onClick={() => openWizard(!wizard)}
                          >
                            Create Staff
                          </Button>
                        </Box>
                      }
                    />
                  )}
                </Fragment>
              )}
            </Box>
          </Box>
        );
      }}
    />
  );
};

export default ClassList;
