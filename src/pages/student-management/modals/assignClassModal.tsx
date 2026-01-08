import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useClassMembersAssign from 'general-hooks/useClassMembersAssign';
import { IClassInfo, IStudentDto } from 'pages/safsims-configuration/classArmProfile/interface';
import { createForm } from 'rc-form';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';

interface IProps {
  open: boolean;
  close: () => void;
  classInformationList: IClassInfo[];
  studentDetail: IStudentDto;
  students: IStudentDto[];
  form;
  getAllStudents: (data: any) => void;
  refetch?: () => void;
}

const AssignClassModal = ({
  open,
  close,
  classInformationList,
  studentDetail,
  students,
  form,
  getAllStudents,
  refetch,
}: IProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const paginationDefault = {
    offset: 0,
    limit: 10,
  };

  const { loading, assignClassMembers } = useClassMembersAssign();

  const handleAsssignClass = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          student_ids: students
            ?.filter((item) => item?.id === studentDetail?.id)
            ?.map((item) => item?.id),
          class_information_dto: values.arms?.value,
        };

        assignClassMembers(data, onSuccess);
      }
    });
  };

  const onClose = () => {
    close();
    resetFields();
  };

  const onSuccess = () => {
    onClose();
    getAllStudents(paginationDefault);
    refetch?.();
  };

  const width = useBreakpointValue({ base: '90%', md: '45vw' });

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box
          background="#F7F9FC"
          pad="40px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          }}
        >
          <Box pad="0 0 30px">
            <Text size={Theme.H5}>Assign Class</Text>
          </Box>
          <>
            <Box>
              <Text block bold size="14px" style={{ margin: '5px 0' }}>
                {nameOrder({ data: studentDetail }) || '--/--'}
              </Text>
              <Text block size="11px">
                Select a class to assign student to
              </Text>
              <Spacer />
              <Box style={{ borderBottom: '1px solid #d1d1d1' }} />
            </Box>
            <Box margin="20px 0 0">
              <Grid default="minmax(auto, 400px) auto" gap="30px" alignItems="center">
                <Select
                  style={{ width: '100%' }}
                  options={classInformationList?.map((classInformation) => {
                    return {
                      label: `${classInformation?.class_level?.short_name} ${classInformation?.arm?.name}`,
                      value: classInformation,
                    };
                  })}
                  label={<Text size="9px">Select class</Text>}
                  spaceTop
                  error={getFieldError('arms') ? 'Please select a class' : null}
                  {...getFieldProps('arms', {
                    initialValue: [],
                    rules: [{ required: true }],
                  })}
                />
              </Grid>
            </Box>
          </>
        </Box>

        <ModalFooter>
          <Box Box pad="20px" align="right">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button onClick={handleAsssignClass} progress={loading} disabled={loading}>
              <Text>Assign Class</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AssignClassModal);
