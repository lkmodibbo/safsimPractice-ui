import { Box, Button, Checkbox, Notify, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import { ProjectionConfigDto, SubjectDto } from 'generated';
import { useProjectionConfig } from 'pages/safsims-configuration/classArmProfile/hooks/useProjectionConfig';
import { createForm } from 'rc-form';
import { useEffect } from 'react';

type ConfigModalProps = {
  open: boolean;
  onClose: () => any;
  callback: () => any;
  classLevelId: string;
  subject: SubjectDto;
  form: any;
  config: ProjectionConfigDto;
};

const ConfigModal = ({
  open,
  onClose,
  callback,
  subject,
  classLevelId,
  config,
  form,
}: ConfigModalProps) => {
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
      resetFields();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const { loadingSave, postProjectionConfig, putProjectionConfig } = useProjectionConfig();

  const onSubmit = () => {
    validateFields(async (error, values) => {
      if (!error) {
        if (values?.track_progress && 1 > values?.lines_per_page) {
          return Notify('Lines per page must be greater than zero (0)', { status: 'info' });
        }

        const payload = {
          lines_per_page: values?.lines_per_page,
          track_progress: values?.track_progress ? true : false,
        };

        if (config?.id) {
          payload['id'] = config?.id;
          const editAction = await putProjectionConfig(payload);
          if (editAction?.success) {
            callback();
            onClose();
          }
        } else {
          payload['subject_id'] = subject?.id;
          payload['class_level_id'] = classLevelId;
          const createAction = await postProjectionConfig(payload);
          if (createAction?.success) {
            callback();
            onClose();
          }
        }
      }
    });
  };

  return (
    <SideSheet open={open} onClose={onClose} width="400px" style={{ position: 'relative' }}>
      <Box pad="24px">
        <Text block bold size={Theme.H6} style={{ fontSize: '700' }}>
          Projection Configuration
        </Text>
        <Spacer />
        <Text block>
          Make Adjustments to the projection configuration for <b>{subject?.subject_name}</b>
        </Text>
        <Spacer space={40} />

        <Box style={{ maxHeight: 'calc(100vh - 190px)', overFlowY: 'scroll' }}>
          <Box pad="10px 0 20px 0">
            <PrimaryInput
              label="Number of Lines per Page"
              type="number"
              block
              placeholder="Enter number of lines"
              error={getFieldError('lines_per_page') ? 'Pages is required' : null}
              {...getFieldProps('lines_per_page', {
                rules: [{ required: true }],
                initialValue: config?.lines_per_page ? config?.lines_per_page : null,
              })}
            />
          </Box>

          <Box pad="10px 0 20px 0">
            <>
              <Checkbox
                label={'Monitor Progress Tracking'}
                size="20px"
                {...getFieldProps('track_progress', {
                  rules: [],
                  initialValue: config?.track_progress ? config?.track_progress : null,
                })}
                checked={getFieldValue('track_progress') === true ? true : false}
              />
            </>
          </Box>
        </Box>

        <Box pad="20px 24px" width="100%" style={{ position: 'fixed', bottom: '0', left: '0' }}>
          <Button
            disabled={loadingSave}
            loading={loadingSave}
            onClick={() => onSubmit()}
            spaceRight
          >
            Save Changes
          </Button>
          <Button
            onClick={onClose}
            pale
            color={Theme.PrimaryFontColor}
            fontColor={Theme.PrimaryFontColor}
          >
            Cancel
          </Button>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default createForm()(ConfigModal);
