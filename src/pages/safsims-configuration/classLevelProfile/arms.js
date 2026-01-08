import { Button, DropDown, EmptyState, Table } from '@flexisaf/flexibull2';
import { Badge } from 'components/Badge';
import { Theme } from 'config/theme';
import moment from 'moment';
import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';

const columns = [
  {
    title: 'Arm Name',
    dataIndex: 'arm_name',
    key: 'arm_name',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const ArmsTab = ({
  arms,
  handleViewArmProfile,
  currentSession,
  currentTermUUID,
  currentTerm,
  classLevelData,
  fetchClassInformationByArmID,
}) => {
  let history = useNavigate();

  const data = arms
    ? arms.map((item) => {
        return {
          id: item.id,
          arm_name: item.name,
          date_created: moment(item.date_created).format('YYYY-MM-DD'),
          status: item.active_status,
        };
      })
    : [];

  const handleClassInfo = (id) => {
    const data = {
      offset: 0,
      limit: 10,
      armId: id,
      classLevelId: classLevelData.id,
      termId: currentTerm,
    };
    fetchClassInformationByArmID(data, `class-level/${classLevelData.id}`);
    history(`/class-arm/${id}`);
  };

  const handleMenu = (id) => {
    return [
      {
        label: 'View Details',
        iconLeft: 'saf-eye',
        onClick: () => handleClassInfo(id),
      },
    ];
  };

  return (
    <Fragment>
      {data.length ? (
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
              {data.map((elem, index) => {
                const status = elem.status;
                const id = elem.id;

                delete elem.status;
                delete elem.id;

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
                      {status === 'ACTIVE' ? (
                        <Badge color={Theme.PrimaryGreen} label="Active" />
                      ) : (
                        <Badge color={Theme.PrimaryRed} label="Inactive" />
                      )}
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
      ) : (
        <EmptyState type="users" title="There are currently no records." />
      )}
    </Fragment>
  );
};

export default ArmsTab;
