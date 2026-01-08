import {
  Box,
  Button,
  Checkbox,
  EmptyState,
  Loader,
  PageTitle,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import BreadCrumbs from '../../../components/breadcrumb';

import {
  selectButtonLoading,
  selectClassLevelsList,
  selectCurrentClassLevelId,
  selectCurrentTerm,
  selectIsLoading,
  selectListOfActiveArms,
} from 'redux/configuration/selector';

import {
  createClassInformationStart,
  fetchActiveArmsStart,
  fetchClassLevelStart,
} from 'redux/configuration/actions';

const columns = [
  {
    title: 'S/N',
    dataIndex: 's/n',
    key: 's/n',
  },
  {
    title: 'Levels',
    dataIndex: 'levels',
    key: 'levels',
  },
  {
    title: 'Arms',
    dataIndex: 'arms',
    key: 'arms',
  },
  {
    title: 'Action',
    dataIndex: 'action',
    key: 'action',
  },
];

const AssignArm = ({
  fetchActiveArms,
  listOfActiveArms,
  buttonLoading,
  isLoading,
  classLevelsList,
  fetchClassLevel,
  createClassInformation,
  currentClassLevelId,
  currentTerm,
}) => {
  useEffect(() => {
    fetchActiveArms();
    fetchClassLevel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [listOfClassLevel, setListOfClassLevel] = useState([...classLevelsList]);

  const handleArmSelection = (e, classLevelIndex, classLevel, selectedArm) => {
    e.stopPropagation();

    if (e.target.checked) {
      const armsArr = classLevel.arms ? classLevel.arms : [];
      classLevel.arms = [...armsArr, selectedArm];
      listOfClassLevel.splice(classLevelIndex, 1, classLevel);

      setListOfClassLevel([...listOfClassLevel]);
    } else {
      const newList = classLevel.arms.filter((arm) => {
        return arm.id !== selectedArm.id;
      });

      classLevel.arms = newList;
      listOfClassLevel.splice(classLevelIndex, 1, classLevel);

      setListOfClassLevel([...listOfClassLevel]);
    }
  };

  const handleSubmit = (classLevel) => {
    const currentClassLevel = classLevelsList.filter((item) => classLevel.id === item.id)[0];
    let data;

    data = {
      class_level_id: classLevel.id,
      term_id: currentTerm,
      arm_ids: classLevel.arms.map((arm) => arm.id),
    };
    createClassInformation(data);
  };
  return (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text bold title="Assign Arms to Levels" size={Theme.H6}>
          Assign Arms to Levels
        </Text>{' '}
      </PageTitle>
      <BreadCrumbs links={[{ path: '/class-arm', text: 'Classes' }]} last="Assign arms to level" />

      {isLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box margin="30px 0">
          {listOfClassLevel.length ? (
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
                  {listOfClassLevel.map((elem, index) => {
                    const arms = elem.arms
                      ? elem.arms.map((arm) => {
                          return arm.id;
                        })
                      : [];
                    let idx = index;
                    return (
                      <tr index={elem.id}>
                        <td>{++idx}</td>
                        <td>
                          <Text size="15px" bold block>
                            {elem.short_name}
                          </Text>
                          <Text size="11px" color={Theme.PrimaryGrey}>
                            {elem.name}
                          </Text>
                        </td>

                        <td>
                          {listOfActiveArms.map((item) => {
                            return (
                              <Checkbox
                                checked={arms.includes(item.id)}
                                index={item.id}
                                color={Theme.PrimaryGreen}
                                label={item.name}
                                elevate="high"
                                spaceRight="50px"
                                onClick={(e) => handleArmSelection(e, index, elem, item)}
                              />
                            );
                          })}
                        </td>
                        <td>
                          <Button
                            disabled={!elem.arms.length}
                            onClick={() => handleSubmit(elem)}
                            progress={currentClassLevelId === elem.id}
                          >
                            Save
                          </Button>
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
        </Box>
      )}
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  listOfActiveArms: selectListOfActiveArms,
  isLoading: selectIsLoading,
  classLevelsList: selectClassLevelsList,
  currentClassLevelId: selectCurrentClassLevelId,
  currentTerm: selectCurrentTerm,
});

const mapDispatchToProps = (dispatch) => ({
  fetchActiveArms: () => dispatch(fetchActiveArmsStart()),
  fetchClassLevel: () => dispatch(fetchClassLevelStart()),
  createClassInformation: (data) => dispatch(createClassInformationStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AssignArm);
