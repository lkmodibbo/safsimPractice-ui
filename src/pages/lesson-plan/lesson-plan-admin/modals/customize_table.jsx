import {
  Box,
  Button,
  DropDown,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import styled from 'styled-components';

export const NameTag = styled('span')`
  padding: 3px 5px;
  background-color: #ebedf2;
  border-radius: 3px;
  color: #555;
  font-size: 10px;
  text-transform: uppercase;
`;

const CustomTable = styled.table`
  font-family: arial, sans-serif;
  border-collapse: collapse;
  width: 100%;
  margin: 0;

  & .flexi-select {
    height: 40px;
    outline: none;
    & .flexi__control {
      border: none;
      background-color: transparent;
      outline: none;

      &.flexi__control--menu-is-open {
        box-shadow: none;
      }
      &.flexi__control--is-focused {
        border: none;
      }
    }
  }

  & tr:nth-child(even) {
    background-color: ${(props) => props.rowColor};
  }

  & th {
    border: 1px solid ${(props) => (props.borderColor ? props.borderColor : '#dddddd')};
    text-align: left;
    font-weight: 500;
    position: relative;
  }
  & tbody {
    & td {
      background-color: rgba(234, 238, 244, 0.4);
      height: 120px;
      padding: 8px;
      border-right: 1px dashed ${(props) => (props.borderColor ? props.borderColor : '#dddddd')};
      text-align: left;
      font-weight: 500;

      &:nth-child(1) {
        border-left: 1px solid ${(props) => (props.borderColor ? props.borderColor : '#dddddd')};
      }

      &:nth-last-of-type() {
        border-right: 1px solid ${(props) => (props.borderColor ? props.borderColor : '#dddddd')};
      }
    }
  }

  & tfoot {
    & td {
      border: 1px solid ${(props) => (props.borderColor ? props.borderColor : '#dddddd')};
      text-align: left;
      font-weight: 500;
    }
  }
`;

const defaultHeaders = [
  { name: 'step', key: 'step' },
  { name: "Teacher's Activity", key: 'teacher_activity' },
  { name: "Pupil's Activity", key: 'pupil_ctivity' },
  { name: 'Learning Points', key: 'learning_points' },
  { name: 'Duration', key: 'duration' },
];

const CustomizeTable = ({ open, close, setcontentColumns, contentColumns }) => {
  const [headers, setHeaders] = useState(
    contentColumns?.length
      ? contentColumns
      : [
          { name: 'step', key: 'step' },
          { name: "Teacher's Activity", key: 'teacher_activity' },
        ],
  );
  const [menuList, setMenuList] = useState(
    defaultHeaders?.filter(({ name: id1 }) => !headers?.some(({ name: id2 }) => id2 === id1)),
  );

  const [rerender, setRenderer] = useState(false);

  const handleAddColumn = (item, index) => {
    const newList = [...headers, item];
    menuList.splice(index, 1);
    setMenuList(menuList);
    setHeaders(newList);
    setRenderer(!rerender);
  };

  const handleChangeColumn = (elem, idx, item, index) => {
    if (elem.key === 'remove_column') {
      headers.splice(index, 1);
      const newList = [item, ...menuList];
      setHeaders(headers);
      setMenuList(newList);
      setRenderer(!rerender);
    } else {
      headers.splice(index, 1, elem);
      menuList.splice(idx, 1, item);
      setHeaders(headers);
      setMenuList(menuList);
      setRenderer(!rerender);
    }
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="60vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box height="auto" style={{ borderRadius: '5px' }}>
          <Box pad="33px 40px" width="80%">
            <Box>
              <Text size="16px">Table customisation</Text>
            </Box>
            <Box margin="40px 0 0">
              <CustomTable>
                <thead>
                  <tr>
                    {headers?.map((item, index) => {
                      return (
                        <th key={item.key}>
                          <Box pad="15px 10px">
                            <DropDown
                              label={
                                <Button
                                  pad="0 10px"
                                  color="transparent"
                                  fontColor={Theme.PrimaryFontColor}
                                  iconRight={<i className="form-right-open" />}
                                >
                                  <Text
                                    style={{
                                      transform: item.transform,
                                      fontWeight: item.headerfontWeight,
                                    }}
                                  >
                                    {item.name}
                                  </Text>
                                </Button>
                              }
                              menuAlign="bottom left"
                              trigger="click"
                            >
                              {[...menuList, { name: 'Remove column', key: 'remove_column' }].map(
                                (elem, idx) => (
                                  <li
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => handleChangeColumn(elem, idx, item, index)}
                                    key={elem.key}
                                  >
                                    {elem.name}
                                  </li>
                                ),
                              )}
                            </DropDown>
                          </Box>
                        </th>
                      );
                    })}
                    {menuList?.length ? (
                      <th style={{ background: 'rgba(219, 217, 224, .15)' }}>
                        <Box pad="8px 10px" align="left" width="45%" margin="0 auto">
                          <DropDown
                            label={
                              <Button
                                pad="0 10px"
                                color="transparent"
                                fontColor={Theme.PrimaryFontColor}
                                iconRight={<i className="form-plus" />}
                              >
                                <Text>Add Column</Text>
                              </Button>
                            }
                            menuAlign="bottom left"
                            trigger="click"
                            style={{ margin: '0 auto' }}
                          >
                            {menuList?.map((item, index) => (
                              <li onClick={() => handleAddColumn(item, index)} key={item.key}>
                                {item.name}
                              </li>
                            ))}
                          </DropDown>
                        </Box>
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {headers?.map((item, index) => (
                      <td key={item.key}></td>
                    ))}
                  </tr>
                </tbody>
              </CustomTable>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button onClick={close} pale color="#707070" fontColor="#707070" spaceRight>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setcontentColumns(headers);
                close();
              }}
            >
              Apply customisation
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default CustomizeTable;
