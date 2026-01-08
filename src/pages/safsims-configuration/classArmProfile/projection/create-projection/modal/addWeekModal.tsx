import {
  Box,
  Button,
  Checkbox,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  CreateWeeklyProjectionRequest,
  SubjectDto,
  UpdateWeeklyProjectionRequest,
  WeeklyProjectionDto,
} from 'generated';
import { useWeeklyProjection } from 'pages/safsims-configuration/classArmProfile/hooks/useWeeklyProjection';
import { createForm } from 'rc-form';
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface IProps {
  open: string | boolean;
  close: () => void;
  form: any;
  subject: SubjectDto;
  classLevelId: string;
  callback: any;
  weeklyConfig: WeeklyProjectionDto[];
}

const AddWeekModal = ({
  open,
  close,
  form,
  subject,
  classLevelId,
  callback,
  weeklyConfig,
}: IProps) => {
  const isEditMode = open === 'EDIT';
  const initialCount = weeklyConfig?.length ?? 0;

  const [weekList, setWeekList] = useState<WeeklyProjectionDto[]>([{ id: uuidv4() }]);
  const {
    getFieldProps,
    getFieldError,
    validateFields,
    setFieldsValue,
    resetFields,
    getFieldValue,
  } = form;

  useEffect(() => {
    if (open) {
      if (isEditMode) setWeekList(weeklyConfig);
      resetFields();
    } else {
      setWeekList([{ id: uuidv4(), order: 0 }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, open, weeklyConfig]);

  const { postWeeklyConfig, putWeeklyConfig, loadingSave } = useWeeklyProjection();

  const onClose = useCallback(() => {
    resetFields();
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async () => {
    validateFields(async (error, values) => {
      if (!error) {
        const createPayload: CreateWeeklyProjectionRequest[] = [];
        const editpayload: UpdateWeeklyProjectionRequest = {
          class_level_id: classLevelId,
          subject_id: subject?.id,
          weekly_projection_requests: [],
        };

        let errorExist = ''; // Used to check for error on internal validation
        weekList?.forEach((item, index) => {
          let prevWeek = weekList[index - 1];
          let noPrev = false;

          if (index !== 0 && prevWeek?.revision_week && !item?.revision_week) {
            Array.from({ length: index + 1 }, (_, loop_index) => {
              const removeIndex = index - loop_index - 1;
              const newPrevWeeek = weekList[removeIndex];
              if (prevWeek?.revision_week === true && newPrevWeeek?.revision_week !== true) {
                prevWeek = newPrevWeeek;
              }

              if (prevWeek?.revision_week === true && removeIndex === 0) {
                noPrev = true;
              }
            });
          }

          const prevEnd = index !== 0 ? getFieldValue(`end-${prevWeek?.id}`) : null;
          const startValue =
            isEditMode || index === 0 || item?.revision_week || noPrev
              ? values[`start-${item?.id}`]
                ? parseFloat(values[`start-${item?.id}`])
                : 0
              : parseFloat(prevEnd ?? 0);

          const endValue = values[`end-${item?.id}`] ? parseFloat(values[`end-${item?.id}`]) : 0;

          if (startValue > endValue && item?.revision_week !== true) {
            const msg = `Start  must be less than End in Week ${index + 1}`;
            errorExist = msg;
            return Notify(msg, {
              status: 'info',
            });
          }

          createPayload.push({
            class_level_id: classLevelId,
            end: endValue,
            revision_week: item?.revision_week,
            start: startValue,
            title: `Week ${initialCount + index + 1}`,
            subject_id: subject?.id,
            order: initialCount + index,
          });

          editpayload?.weekly_projection_requests?.push({
            end: endValue,
            revision_week: item?.revision_week,
            start: startValue,
            title: `Week ${index + 1}`,
            weekly_projection_id: item?.id,
            order: index,
          });
        });

        if (!errorExist) {
          if (isEditMode) {
            // HANDLE EDIT ACTION
            const editAction = await putWeeklyConfig(editpayload);
            if (editAction?.success) {
              callback();
              close();
            }
          } else {
            // HANDLE CREATE ACTION
            const createAction = await postWeeklyConfig(createPayload);
            if (createAction?.success) {
              callback();
              close();
            }
          }
        }
      }
    });
  };

  const addRow = () => {
    const newId = uuidv4();
    setWeekList([...weekList, { id: newId }]);
  };

  const toggleRevision = (value, index) => {
    const newList = [...weekList];
    newList[index]['revision_week'] = value;
    setWeekList(newList);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="45vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px">{isEditMode ? 'Edit' : `Add`} Week</Text>
          <Spacer />
          <Text block size="12px">
            Use the form below to add week
          </Text>

          <Box pad="30px 0 0 0">
            <Grid default="60px minmax(auto, 300px) auto auto 40px">
              <>
                <Box pad="10px 0">
                  <Text bold>Revision</Text>
                </Box>
                <Box pad="10px 0">
                  <Text bold>Title</Text>
                </Box>
                <Box pad="10px 0">
                  <Text bold> Start</Text>
                </Box>
                <Box pad="10px 0">
                  <Text bold> End</Text>
                </Box>
                <Box />
              </>
              {weekList?.map((item, index) => {
                let prevWeek = weekList[index - 1];
                let noPrev = false;

                if (index !== 0 && prevWeek?.revision_week && !item?.revision_week) {
                  Array.from({ length: index + 1 }, (_, loop_index) => {
                    const removeIndex = index - loop_index - 1;
                    const newPrevWeeek = weekList[removeIndex];
                    if (prevWeek?.revision_week === true && newPrevWeeek?.revision_week !== true) {
                      prevWeek = newPrevWeeek;
                    }

                    if (prevWeek?.revision_week === true && removeIndex === 0) {
                      noPrev = true;
                    }
                  });
                }

                const prevEnd = index !== 0 ? getFieldValue(`end-${prevWeek?.id}`) : null;
                const startProps =
                  isEditMode || index === 0 || item?.revision_week || noPrev
                    ? getFieldProps(`start-${item?.id}`, {
                        rules: [{ required: true }],
                        initialValue: item?.start ?? null,
                      })
                    : { value: prevEnd ? parseFloat(prevEnd) : null };

                return (
                  <>
                    <Box alignItems="center">
                      <span
                        onClick={() => toggleRevision(item?.revision_week ? false : true, index)}
                      >
                        <Checkbox
                          checked={item?.revision_week}
                          label={''}
                          size="20px"
                          // onClick={() => toggleRevision(item?.revision_week ? false : true, index)}
                        />
                      </span>
                    </Box>
                    <Box>
                      <Input
                        placeholder="Enter week name"
                        disabled={true}
                        // label="Week Title"
                        style={{
                          width: '100%',
                        }}
                        value={`Week ${isEditMode ? index + 1 : initialCount + index + 1}`}
                      />
                    </Box>
                    <Box>
                      <Input
                        disabled={!(isEditMode || index === 0 || item?.revision_week || noPrev)}
                        placeholder="Start: 0"
                        // label="Start"
                        type="number"
                        block
                        error={getFieldError(`start-${item?.id}`) ? 'Start is required' : null}
                        {...startProps}
                      />
                    </Box>
                    <Box>
                      <Input
                        placeholder="End: 10"
                        type="number"
                        // label="End"
                        block
                        error={getFieldError(`end-${item?.id}`) ? 'End is required' : null}
                        {...getFieldProps(`end-${item?.id}`, {
                          rules: [{ required: true }],
                          initialValue: item?.end ?? null,
                        })}
                      />
                    </Box>
                    {weekList?.length > 1 && (
                      <span
                        style={{
                          color: '#ed5485',
                          background: '#ffe8f0',
                          borderColor: '#ED5485',
                          fontSize: '23px',
                          width: '42px',
                          height: '42px',
                          textAlign: 'center',
                          padding: '5px 0',
                          cursor: 'pointer',
                          borderRadius: Theme.PrimaryRadius,
                        }}
                        onClick={() =>
                          setWeekList(weekList?.filter((_wl, wl_index) => index !== wl_index))
                        }
                      >
                        <i className="saf-trash" />
                      </span>
                    )}
                  </>
                );
              })}
            </Grid>
            {!isEditMode && (
              <Box pad="10px 0">
                <Button
                  height={25}
                  style={{ backgroundColor: '#383a3f', color: `${Theme.PrimaryWhite}` }}
                  icon={<i className="saf-add" />}
                  onClick={() => addRow()}
                >
                  Add another
                </Button>
              </Box>
            )}
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" margin="0px 0 0" pad="20px 30px" background="#fff">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button disabled={loadingSave} loading={loadingSave} onClick={() => onSubmit()}>
              <Text>Save</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AddWeekModal);
