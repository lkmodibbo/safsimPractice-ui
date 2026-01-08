import {
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Loader,
  Modal,
  ModalBody,
  ModalFooter,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import { EvaluationDto } from 'generated';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { SubBreakdown } from '../grading/styles';

type IProps = {
  isOpen: boolean;
  onClose: () => void;
  buttonLoading: boolean;
  createEvaluation: (data, callback) => void;
  fetchAllEvaluation: () => void;
  editMode: boolean;
  editLoading: boolean;
  singleEvaluation: EvaluationDto;
  editEvaluation: (data, callback) => void;
  form?: any;
};

const GradeEvaluationModal = ({
  isOpen,
  onClose,
  buttonLoading,
  createEvaluation,
  fetchAllEvaluation,
  editMode,
  editLoading,
  singleEvaluation,
  editEvaluation,
  form,
}: IProps) => {
  const [evalItems, setEvalItems] = useState<any>([]);
  const [evalKey, setEvalKey] = useState<string>('');
  const [evalValue, setEvalValue] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);

  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const handleCheck = (e) => {
    e.stopPropagation();
    setChecked(e.target.checked);
  };

  const handleClose = () => {
    reset();
    if (!checked) onClose();
  };

  const reset = () => {
    resetFields();
    setEvalKey('');
    setEvalValue('');
    setEvalItems([]);
  };

  const handleSubmit = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          title: values.eval_title,
          abbreviation: values.title_abbrev,
          evaluation_items: evalItems,
          ...(editMode ? { id: singleEvaluation.id } : {}),
        };

        if (evalKey && evalValue) {
          data.evaluation_items.push({
            key: evalKey,
            value: evalValue,
            ...(editMode ? { id: null } : {}),
          });
          setEvalKey('');
          setEvalValue('');
        }
        if (!evalItems.length && !(evalKey && evalValue))
          return Notify('You need to enter at least one evaluation item.', { status: 'info' });

        const successCallback = () => {
          handleClose();
          fetchAllEvaluation();
        };

        if (editMode) {
          editEvaluation(data, successCallback);
        } else {
          createEvaluation(data, successCallback);
        }
      }
    });
  };

  const onAdd = () => {
    if (!evalKey) return Notify('You must enter an evaluation key', { status: 'info' });
    if (!evalValue) return Notify('You must enter an evaluation value', { status: 'info' });
    const newItems = {
      key: evalKey,
      value: evalValue,
      ...(editMode ? { id: null } : {}),
    };
    setEvalItems([...evalItems, newItems]);
    setEvalKey('');
    setEvalValue('');
  };

  const onUpdate = (e, item, id) => {
    e.stopPropagation();

    const objIndex = id;
    const evalCopy = [...evalItems];
    const { name, value } = e.target;
    const fieldName = name.split('_')[0];
    const objToUpdate = evalItems.find((_, index) => index === id);

    if (objToUpdate) {
      objToUpdate[fieldName] = value;
      evalCopy[objIndex] = objToUpdate;
      setEvalItems(evalCopy);
    }
  };

  const onDelete = (id) => {
    const filteredItems = evalItems.filter((_, index) => index !== id);
    setEvalItems(filteredItems);
  };

  useEffect(() => {
    if (editMode) {
      if (!singleEvaluation.evaluation_items) return;
      setEvalItems(singleEvaluation.evaluation_items);
    }
  }, [editMode, singleEvaluation.evaluation_items]);

  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width="45vw">
        {editLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            <Box pad="20px">
              <Text bold size={Theme.H6} style={{ fontWeight: '500' }}>
                {editMode ? 'Edit' : 'Add'} Evaluation
              </Text>

              <Spacer space={60} />

              <Grid default="1fr 1fr">
                <PrimaryInput
                  placeholder="Enter evaluation title"
                  label="Evaluation title"
                  error={getFieldError('eval_title') ? 'Evaluation title is required' : null}
                  {...getFieldProps('eval_title', {
                    initialValue: editMode ? singleEvaluation.title : '',
                    rules: [{ required: true }],
                  })}
                />
                <PrimaryInput
                  placeholder="Enter abbreviation"
                  label="Title abbreviation"
                  width="200px"
                  error={getFieldError('title_abbrev') ? 'Abbreviation is required' : null}
                  {...getFieldProps('title_abbrev', {
                    initialValue: editMode ? singleEvaluation.abbreviation : '',
                    rules: [{ required: true }],
                  })}
                />
              </Grid>
            </Box>
            <Spacer space={5} />
            <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <SubBreakdown style={{ maxHeight: '250px', overflowY: 'scroll' }}>
                {evalItems.length
                  ? evalItems?.map((item, index) => {
                      return (
                        <li className="timeline-item" key={index}>
                          <span className="timeline-item-icon">
                            <Box
                              background={Theme.PrimaryBorderColor}
                              width="5px"
                              height="5px"
                              style={{ borderRadius: '100px' }}
                            />
                          </span>
                          <div className="new-comment">
                            <Grid default="repeat(3, max-content)">
                              <Input
                                width="130px"
                                type="text"
                                name={`key_${index + 1}`}
                                placeholder="Key e.g A, 1"
                                error={getFieldError(`key_${index + 1}`) ? 'Key is required' : null}
                                {...getFieldProps(`key_${index + 1}`, {
                                  initialValue: item.key,
                                  rules: [{ required: true }],
                                })}
                                onChange={(e) => onUpdate(e, item, index)}
                              />
                              <Input
                                width="300px"
                                type="text"
                                name={`value_${index + 1}`}
                                placeholder="Value e.g can do better"
                                error={
                                  getFieldError(`value_${index + 1}`) ? 'Value is required' : null
                                }
                                {...getFieldProps(`value_${index + 1}`, {
                                  initialValue: item.value,
                                  rules: [{ required: true }],
                                })}
                                onChange={(e) => onUpdate(e, item, index)}
                              />

                              <Button
                                pale
                                color="rgba(0, 0, 0, 0)"
                                fontColor={Theme.PrimaryRed}
                                iconLeft={
                                  <span
                                    className="saf-add"
                                    style={{ transform: 'rotate(45deg)', fontSize: Theme.H6 }}
                                  />
                                }
                                onClick={() => onDelete(index)}
                              >
                                Remove
                              </Button>
                            </Grid>
                          </div>
                        </li>
                      );
                    })
                  : null}
                <li className="timeline-item">
                  <span className="timeline-item-icon">
                    <Box
                      background={Theme.PrimaryBorderColor}
                      width="5px"
                      height="5px"
                      style={{ borderRadius: '100px' }}
                    />
                  </span>
                  <div className="new-comment">
                    <Grid default="repeat(2, max-content)">
                      <Input
                        width="130px"
                        type="text"
                        placeholder="Key e.g A, 1"
                        value={evalKey}
                        onChange={(e) => setEvalKey(e.target.value)}
                      />
                      <Input
                        width="300px"
                        type="text"
                        placeholder="Value e.g can do better"
                        value={evalValue}
                        onChange={(e) => setEvalValue(e.target.value)}
                      />
                    </Grid>
                  </div>
                </li>
              </SubBreakdown>
            </Box>
            <Box pad="20px">
              <Button color={Theme.PrimaryFontColor} onClick={onAdd}>
                Add another
              </Button>
            </Box>

            <Spacer space={30} />
            <ModalFooter>
              <Box pad="20px">
                <Grid default="1fr 1fr">
                  {!editMode ? (
                    <Checkbox
                      label="Save and create another"
                      checked={checked}
                      onChange={(e) => handleCheck(e)}
                    />
                  ) : (
                    <Box />
                  )}

                  <Box align="right">
                    <Button
                      pale
                      onClick={() => {
                        onClose();
                        reset();
                      }}
                      spaceRight
                      color={Theme.PrimaryFontColor}
                      fontColor={Theme.PrimaryFontColor}
                    >
                      Cancel
                    </Button>

                    <Button onClick={handleSubmit} progress={buttonLoading}>
                      Save
                    </Button>
                  </Box>
                </Grid>
              </Box>
            </ModalFooter>
          </>
        )}
      </ModalBody>
    </Modal>
  );
};
export default createForm()(GradeEvaluationModal);
