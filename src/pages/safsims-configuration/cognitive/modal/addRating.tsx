import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  MultiTooltip,
  MultiTooltiptext,
  Text,
} from '@flexisaf/flexibull2';
import { FlexiColor } from 'components/colorpicker';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { NakedTable } from 'components/StyledTable';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import SkillRatingTemplate from './RatingTemplate';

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
  form?: any;
  createSkillRating(val: Record<string, any>): any;
};
type RatingProps = {
  rating: string;
  remark: string;
  rating_order: number;
  color?: string;
};

const AddRating = ({ open, close, buttonLoading, form, createSkillRating }) => {
  const {
    getFieldProps,
    getFieldError,
    validateFields,
    getFieldValue,
    setFieldsValue,
    resetFields,
  } = form;

  const [rating_name, setRatingName] = useState<string>('');

  const [listOfItems, setItems] = useState<Record<string, any>[]>([
    {
      id: 1,
    },
  ]);
  const [template, setTemplate] = useState<boolean>(false);
  const [ratingTemplateData, setRatingTemplateData] = useState<RatingProps[]>([]);

  const handleAddClick = () => {
    setItems([
      ...listOfItems,
      {
        id: listOfItems[listOfItems.length - 1].id + 1,
      },
    ]);
  };

  const handleRemoveClick = (index) => {
    const list = [...listOfItems];
    list.splice(index, 1);
    setItems(list);
    setFieldsValue({ [`rating${index}`]: '' });
  };

  const handleGrade = (e, index, id) => {
    e.stopPropagation();
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.rating = e.target.value;

    listOfItems.splice(index, 1, filteredRenderItem);
    setItems(listOfItems);
  };

  const handleRemark = (e, index, id) => {
    e.stopPropagation();
    let filteredRenderItem;
    if (ratingTemplateData.length > 0) {
      filteredRenderItem = ratingTemplateData[index];
      filteredRenderItem.remark = e.target.value;
      setRatingTemplateData((prev) => {
        const current = prev.slice();
        current.splice(index, 1, filteredRenderItem);
        return current;
      });
    } else {
      filteredRenderItem = listOfItems[index];

      filteredRenderItem.remark = e.target.value;

      listOfItems.splice(index, 1, filteredRenderItem);
      setItems(listOfItems);
    }
  };

  const handleColor = (val, index, id) => {
    const filteredRenderItem = listOfItems.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.color = val;
    listOfItems.splice(index, 1, filteredRenderItem);
    setFieldsValue({ [`color${index}`]: val });
    setItems(listOfItems);
  };

  const handleTemplateColor = (val, index) => {
    const filteredRenderItem = ratingTemplateData[index];

    filteredRenderItem.color = val;
    setRatingTemplateData((prev) => {
      const current = prev.slice();
      current.splice(index, 1, filteredRenderItem);
      return current;
    });
    setFieldsValue({ [`color${index}`]: val });
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleSubmit = () => {
    validateFields((err, values) => {
      let data;
      if (!err) {
        if (ratingTemplateData.length > 0) {
          data = {
            rating_name,
            rating_definition_requests: ratingTemplateData,
            callback: () => CheckIfFromOnboarding('SKILL_RATING'),
          };
        } else {
          data = {
            rating_name,
            rating_definition_requests: listOfItems.map((item, index) => {
              return {
                rating: item.rating,
                remark: item.remark,
                color: item.color,
                rating_order: ++index,
              };
            }),
            callback: () => CheckIfFromOnboarding('SKILL_RATING'),
          };
        }
        createSkillRating(data);
      }
    });
  };
  const width = useBreakpointValue({ base: '90%', md: '70vw', lg: '55vw' });

  let errors;
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width={width}>
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box pad="30px 30px 15px">
          <Text size="20px">Add Rating</Text>
          <Box margin="30px 0 0 0 ">
            <PrimaryInput
              label="Rating Name"
              desc="Select trait from to create a grading system for"
              placeholder="e.g Primary skill rating"
              width="300px"
              spaceTop="40px"
              required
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
        <Box pad="0 30px 30px">
          <MultiTooltip>
            <Button
              color={Theme.PrimaryYellow}
              fontColor={Theme.PrimaryFontColor}
              onClick={() => setTemplate(true)}
            >
              Use Template
            </Button>
            <MultiTooltiptext rightEnd>
              <Text>Select from our already define templates to make things faster</Text>
            </MultiTooltiptext>
          </MultiTooltip>
        </Box>
        <ModalFooter>
          <Box
            pad="20px 30px"
            style={{
              overflowY: 'scroll',
            }}
          >
            {/* <Media query="(max-width: 480px">
            {(matches) => {
              return matches ? () : (
                <Fragment></Fragment>
              )
            }}
            </Media> */}
            <Media query="(max-width: 480px">
              {(matches) => {
                return matches ? (
                  <>
                    {listOfItems.map((item, index) => (
                      <>
                        {ratingTemplateData.length > 0 ? (
                          <>
                            {ratingTemplateData.map((data, index) => {
                              <Box
                                margin="15px 0 0"
                                round
                                style={{
                                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                                  position: 'relative',
                                }}
                              >
                                <Box style={{ position: 'absolute', top: '-10px', right: '-10px' }}>
                                  {item.id !== 1 ? (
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
                                          style={{ fontSize: '16px', marginLeft: '-8px' }}
                                        />
                                      }
                                      onClick={() => handleRemoveClick(index)}
                                    />
                                  ) : null}
                                </Box>
                                <Box
                                  pad="15px"
                                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                                >
                                  <PrimaryInput
                                    height="35px"
                                    placeholder="e.g A, B"
                                    width="100%"
                                    disabled
                                    name={`rating${index}`}
                                    label="Grade"
                                    required
                                    spaceTop
                                    error={
                                      (errors = getFieldError(`rating${index}`)
                                        ? 'Grade is required'
                                        : null)
                                    }
                                    {...getFieldProps(`rating${index}`, {
                                      initialValue: data.rating,
                                      rules: [{ required: true }],
                                    })}
                                  />
                                </Box>
                                <Box
                                  pad="15px"
                                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                                >
                                  <PrimaryInput
                                    height="35px"
                                    placeholder="e.g Very good"
                                    width="230px"
                                    name={`remark${index}`}
                                    required
                                    spaceTop
                                    error={
                                      (errors = getFieldError(`remark${index}`)
                                        ? 'Remark is required'
                                        : null)
                                    }
                                    {...getFieldProps(`remark${index}`, {
                                      initialValue: data.remark,
                                      onChange: (e) => handleRemark(e, index, data.rating_order),
                                      rules: [{ required: true }],
                                    })}
                                  />
                                </Box>
                                <Box
                                  pad="15px"
                                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                                >
                                  <FlexiColor
                                    colors={colors}
                                    color={item.color}
                                    size="20px"
                                    name={`color${index}`}
                                    handleChange={(val) => {
                                      handleColor(val, index, item.id);
                                    }}
                                    error={
                                      (errors = getFieldError(`color${index}`)
                                        ? 'Color is required'
                                        : null)
                                    }
                                    {...getFieldProps(`color${index}`, {
                                      initialValue: item.color || '',
                                      rules: [{ required: true }],
                                    })}
                                  />
                                  {
                                    (errors = getFieldError(`color${index}`) && (
                                      <Error className="error">
                                        {(errors = 'Color is required')}
                                      </Error>
                                    ))
                                  }
                                </Box>
                              </Box>;
                            })}
                          </>
                        ) : (
                          <Box
                            margin="15px 0 0"
                            round
                            style={{
                              border: `1px solid ${Theme.PrimaryBorderColor}`,
                              position: 'relative',
                            }}
                          >
                            <Box style={{ position: 'absolute', top: '-10px', right: '-10px' }}>
                              {item.id !== 1 ? (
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
                                      style={{ fontSize: '16px', marginLeft: '-8px' }}
                                    />
                                  }
                                  onClick={() => handleRemoveClick(index)}
                                />
                              ) : null}
                            </Box>
                            <Box
                              pad="15px"
                              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                            >
                              <PrimaryInput
                                height="35px"
                                placeholder="e.g A, B"
                                width="100%"
                                label="Grade"
                                name={`rating${index}`}
                                required
                                spaceTop
                                error={
                                  (errors = getFieldError(`rating${index}`)
                                    ? 'Grade is required'
                                    : null)
                                }
                                {...getFieldProps(`rating${index}`, {
                                  initialValue: item.rating || '',
                                  onChange: (e) => handleGrade(e, index, item.id),
                                  rules: [{ required: true }],
                                })}
                              />
                            </Box>
                            <Box
                              pad="15px"
                              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                            >
                              <PrimaryInput
                                height="35px"
                                placeholder="e.g Very good"
                                width="230px"
                                name={`remark${index}`}
                                label="Remark"
                                required
                                spaceTop
                                error={
                                  (errors = getFieldError(`remark${index}`)
                                    ? 'Remark is required'
                                    : null)
                                }
                                {...getFieldProps(`remark${index}`, {
                                  initialValue: item.remark || '',
                                  onChange: (e) => handleRemark(e, index, item.id),
                                  rules: [{ required: true }],
                                })}
                              />
                            </Box>
                            <Box
                              pad="15px"
                              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                            >
                              <FlexiColor
                                colors={colors}
                                color={item.color}
                                size="20px"
                                name={`color${index}`}
                                handleChange={(val) => {
                                  handleColor(val, index, item.id);
                                }}
                                error={
                                  (errors = getFieldError(`color${index}`)
                                    ? 'Color is required'
                                    : null)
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
                            </Box>
                          </Box>
                        )}
                      </>
                    ))}
                  </>
                ) : (
                  <>
                    {listOfItems.map((item, index) => (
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
                            {ratingTemplateData.length > 0 ? (
                              <>
                                {ratingTemplateData.map((data, index) => {
                                  return (
                                    <tr key={data.rating}>
                                      <td>
                                        <PrimaryInput
                                          height="35px"
                                          placeholder="e.g A, B"
                                          width="100%"
                                          disabled
                                          name={`rating${index}`}
                                          required
                                          error={
                                            (errors = getFieldError(`rating${index}`)
                                              ? 'Grade is required'
                                              : null)
                                          }
                                          {...getFieldProps(`rating${index}`, {
                                            initialValue: data.rating,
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
                                            (errors = getFieldError(`remark${index}`)
                                              ? 'Remark is required'
                                              : null)
                                          }
                                          {...getFieldProps(`remark${index}`, {
                                            initialValue: data.remark,
                                            onChange: (e) =>
                                              handleRemark(e, index, data.rating_order),
                                            rules: [{ required: true }],
                                          })}
                                        />
                                      </td>
                                      <td>
                                        <FlexiColor
                                          colors={colors}
                                          size="20px"
                                          name={`color${index}`}
                                          handleChange={(val) => {
                                            handleTemplateColor(val, index);
                                          }}
                                          error={
                                            (errors = getFieldError(`color${index}`)
                                              ? 'Color is required'
                                              : null)
                                          }
                                          {...getFieldProps(`color${index}`, {
                                            initialValue: '',
                                            rules: [{ required: true }],
                                          })}
                                        />
                                        {
                                          (errors = getFieldError(`color${index}`) && (
                                            <Error className="error">
                                              {(errors = 'Color is required')}
                                            </Error>
                                          ))
                                        }
                                      </td>
                                      <td>
                                        {item.id !== 1 ? (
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
                                        ) : null}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </>
                            ) : (
                              <tr>
                                <td>
                                  <PrimaryInput
                                    height="35px"
                                    placeholder="e.g A, B"
                                    width="100%"
                                    name={`rating${index}`}
                                    required
                                    error={
                                      (errors = getFieldError(`rating${index}`)
                                        ? 'Grade is required'
                                        : null)
                                    }
                                    {...getFieldProps(`rating${index}`, {
                                      initialValue: item.rating || '',
                                      onChange: (e) => handleGrade(e, index, item.id),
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
                                      (errors = getFieldError(`remark${index}`)
                                        ? 'Remark is required'
                                        : null)
                                    }
                                    {...getFieldProps(`remark${index}`, {
                                      initialValue: item.remark || '',
                                      onChange: (e) => handleRemark(e, index, item.id),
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
                                      handleColor(val, index, item.id);
                                    }}
                                    error={
                                      (errors = getFieldError(`color${index}`)
                                        ? 'Color is required'
                                        : null)
                                    }
                                    {...getFieldProps(`color${index}`, {
                                      initialValue: item.color || '',
                                      rules: [{ required: true }],
                                    })}
                                  />
                                  {
                                    (errors = getFieldError(`color${index}`) && (
                                      <Error className="error">
                                        {(errors = 'Color is required')}
                                      </Error>
                                    ))
                                  }
                                </td>
                                <td>
                                  {item.id !== 1 ? (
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
                                  ) : null}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </NakedTable>
                      </Box>
                    ))}
                  </>
                );
              }}
            </Media>

            {ratingTemplateData.length === 0 ? (
              <Box margin="14px">
                <Button color={Theme.PrimaryFontColor} height={32} onClick={handleAddClick}>
                  Add another
                </Button>
              </Box>
            ) : null}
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
            <Button height={37} progress={buttonLoading} onClick={handleSubmit}>
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
      <Box
        display={template ? 'block' : 'none'}
        style={{
          zIndex: 10010,
        }}
      >
        <SkillRatingTemplate
          open={template}
          close={() => setTemplate(false)}
          submit={(value) => setRatingTemplateData(value)}
        />
      </Box>
    </Modal>
  );
};

export default createForm()(AddRating);
