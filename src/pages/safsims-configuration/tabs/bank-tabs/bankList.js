import { Box, Button, DropDown, Grid, Input, Table, Tag } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: 'Accout Name',
    dataIndex: 'account_name',
    key: 'account_name',
  },
  {
    title: 'Bank Name',
    dataIndex: 'bank_name',
    key: 'bank_name',
  },
  {
    title: 'Account Number',
    dataIndex: 'account_number',
    key: 'account_number',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Action',
    dataIndex: '',
    key: 'operations',
  },
];

const data = [
  {
    id: 1,
    account_name: 'Super bank',
    bank_name: 'Access bank',
    account_number: '038030234',
    status: 'active',
  },
];

const BankList = () => {
  const handleMenu = () => {
    return [
      {
        label: 'View Item',
        iconLeft: 'saf-fi-rr-eye',
      },
      {
        label: 'Delete Item',
        iconLeft: 'saf-trash',
      },
    ];
  };

  const pageOptions = [
    { value: 10, label: '10 Rows' },
    { value: 20, label: '20 Rows' },
    { value: 50, label: '50 Rows' },
  ];

  return (
    <Box>
      <Box margin="20px 0 18px 0">
        <Grid default="25% 63.5% 10%">
          <Input name="search" placeholder="Search" />
          <Box />
          <Button>Add Bank</Button>
        </Grid>
      </Box>
      <Box>
        <Table naked striped cellPad="12px 15px">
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
              {data &&
                data.map((elem, index) => {
                  const status = elem.status;

                  delete elem.status;

                  return (
                    <tr key={index}>
                      {Object.keys(elem).map((entry, index) => {
                        return (
                          <td key={index} data-label={entry}>
                            {elem[entry]}
                          </td>
                        );
                      })}
                      <td key="status" data-label="status">
                        {status === 'active' ? (
                          <Tag color={Theme.PrimaryGreen}> Active </Tag>
                        ) : (
                          <Tag color={Theme.PrimaryRed}> Inactive </Tag>
                        )}
                      </td>

                      <td key="action" data-label="action">
                        {
                          <DropDown
                            label={
                              <Box
                                round
                                background={Theme.PrimaryFade}
                                fontColor={Theme.PrimaryGrey}
                                pad="2px 5px"
                              >
                                <i className="saf-more" />
                              </Box>
                            }
                            menuAlign="bottom right"
                            menuList={handleMenu(elem)}
                          />
                        }
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          <Box pad="20px" margin="25px 0 0 0"></Box>
        </Table>
      </Box>
    </Box>
  );
};

export default BankList;
