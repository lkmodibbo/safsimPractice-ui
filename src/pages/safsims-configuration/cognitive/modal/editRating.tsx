import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter, Text } from '@flexisaf/flexibull2';
import { FlexiColor } from 'components/colorpicker';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { NakedTable } from 'components/StyledTable';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import styled from 'styled-components';

const colors: Array<string> = [
  '#F47373',
  '#697689',
  '#37D67A',
  '#2CCCE4',
  '#555555',
  '#dce775',
  '#ff8a65',
  '#ba68c8',
  '#6b48ff',
];

const Error = styled.em`
  color: #d81e5b;
  display: block;
  margin-top: 4px;
`;

type Props = {
  open: boolean;
  close(): void;
  buttonLoading: boolean;
  form: Record<string, (val1?: any, val2?: any) => any>;
  editSkillRating(val: Record<string, any>): any;
  skillRatingData: Record<string, any>;
};

const EditRating = ({
  open,
  close,
  buttonLoading,
  form,
  editSkillRating,
  skillRatingData,
}: Props) => {
  const { getFieldProps, getFieldError, validateFields, setFieldsValue } = form;

  const [rating_name, setRatingName] = useState<string>(skillRatingData.rating_name);

  const [listOfItems, setItems] = useState(skillRatingData.skill_rating_definitions);

  const handleAddClick = () => {
    if (listOfItems?.length) {
      setItems([
        ...listOfItems,
        {
          rating_order: listOfItems[listOfItems?.length - 1].rating_order + 1,
        },
      ]);
    } else {
      setItems([{ rating_order: 1 }]);
    }
  };

  const handleRemoveClick = (index: number) => {
    const list = [...listOfItems];
    list.splice(index, 1);
    setItems(list);
    setFieldsValue({ [`rating${-1}`]: '' });
  };

  const handleGrade = (e, index, id) => {
    e.stopPropagation();
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.rating_order === id;
    })[0];

    filteredRenderItem.rating = e.target.value;

    listOfItems.splice(index, 1, filteredRenderItem);
    setItems(listOfItems);
  };

  const handleRemark = (e, index, id) => {
    e.stopPropagation();
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.rating_order === id;
    })[0];

    filteredRenderItem.remark = e.target.value;

    listOfItems.splice(index, 1, filteredRenderItem);
    setItems(listOfItems);
  };

  const handleColor = (val, index, id) => {
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.rating_order === id;
    })[0];

    filteredRenderItem.color = val;
    listOfItems.splice(index, 1, filteredRenderItem);
    setFieldsValue({ [`color${index}`]: val });
    setItems(listOfItems);
  };

  const handleSubmit = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          skill_rating: {
            rating_name,
            id: skillRatingData.id,
          },

          skill_rating_definitions: listOfItems?.map((item, index) => {
            return {
              id: item.id ? item.id : null,
              rating: item.rating,
              remark: item.remark,
              color: item.color,
              rating_order: item.rating_order,
              skill_rating: {
                rating_name,
                id: skillRatingData.id,
              },
            };
          }),
        };

        editSkillRating(data);
      }
    });
  };

  let errors;
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="55vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box pad="30px 30px 15px">
          <Text size="20px">Edit Rating</Text>
          <Box margin="30px 0 0 0 ">
            <PrimaryInput
              label="Rating Name"
              desc="Select trait from to create a grading system for"
              placeholder="e.g Primary skill rating"
              width="300px"
              spaceTop="40px"
              spaceBottom
              error={(errors = getFieldError('rating_name') ? 'Rating Name is required' : null)}
              {...getFieldProps('rating_name', {
                onChange: (e) => setRatingName(e.target.value),
                initialValue: rating_name || '',
                rules: [{ required: true }],
              })}
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px 30px">
            {listOfItems?.map((item, index) => (
              <Box key={index}>
                <NakedTable>
                  <thead>
                    <tr>
                      {item.id === 1 ? (
                        <Fragment>
                          <th>Grade</th>
                          <th>Remark</th>
                          <th>Grade Color</th>
                          <th></th>
                        </Fragment>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <PrimaryInput
                          height="35px"
                          placeholder="e.g A, B"
                          width="100%"
                          name={`rating${index}`}
                          required
                          error={
                            (errors = getFieldError(`rating${index}`) ? 'Grade is required' : null)
                          }
                          {...getFieldProps(`rating${index}`, {
                            initialValue: item.rating || '',
                            onChange: (e) => handleGrade(e, index, item.rating_order),
                            rules: [{ required: true }],
                          })}
                        />
                      </td>
                      <td>
                        <PrimaryInput
                          height="35px"
                          placeholder="e.g Very good"
                          width="230px"
                          name={`remark${index}`}
                          required
                          error={
                            (errors = getFieldError(`remark${index}`) ? 'Remark is required' : null)
                          }
                          {...getFieldProps(`remark${index}`, {
                            initialValue: item.remark || '',
                            onChange: (e) => handleRemark(e, index, item.rating_order),
                            rules: [{ required: true }],
                          })}
                        />
                      </td>
                      <td>
                        <FlexiColor
                          colors={colors}
                          color={item.color}
                          size="20px"
                          name={`color${index}`}
                          handleChange={(val) => {
                            handleColor(val, index, item.rating_order);
                          }}
                          error={
                            (errors = getFieldError(`color${index}`) ? 'Color is required' : null)
                          }
                          {...getFieldProps(`color${index}`, {
                            initialValue: item.color || '',
                            rules: [{ required: true }],
                          })}
                        />
                        {
                          (errors = getFieldError(`color${index}`) && (
                            <Error className="error">{(errors = 'Color is required')}</Error>
                          ))
                        }
                      </td>
                      <td>
                        <Button
                          color={Theme.PrimaryRed}
                          pad="0 10px"
                          height={25}
                          width={25}
                          style={{ textAlign: 'center' }}
                          round
                          icon={
                            <i
                              className="saf-close-circle"
                              style={{ fontSize: '16px', marginLeft: '-3px' }}
                            />
                          }
                          onClick={() => handleRemoveClick(index)}
                        />
                      </td>
                    </tr>
                  </tbody>
                </NakedTable>
              </Box>
            ))}

            <Box margin="14px">
              <Button color={Theme.PrimaryFontColor} height={32} onClick={handleAddClick}>
                Add another
              </Button>
            </Box>
          </Box>
          <Box pad="20px 30px" align="right">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              onClick={close}
            >
              Cancel
            </Button>
            <Button
              height={37}
              progress={buttonLoading}
              onClick={handleSubmit}
              disabled={!listOfItems?.length}
            >
              Update
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(EditRating);
