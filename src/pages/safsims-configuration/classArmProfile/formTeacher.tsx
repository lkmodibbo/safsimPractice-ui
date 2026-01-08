import { Avatar, Box, Button, Grid, Spacer, Tag, Text } from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePreviousTermGet from 'general-hooks/term-hooks/usePreviousTermGet';
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import { lighten } from 'polished';
import { connect, useDispatch, useSelector } from 'react-redux';
import {
  assignFormTeachersStart,
  fetchAllTeachersStart,
  handleAssignFormTeacherModal,
} from 'redux/class-information/actions';
import {
  selectButtonLoading,
  selectFormTeacherModal,
  selectTeachers,
} from 'redux/class-information/selectors';
import { handleEditClassInfo } from 'redux/configuration/actions';
import { selectClassInfo, selectCurrentTerm } from 'redux/configuration/selector';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { stringToHslColor } from 'utils/utils';
import AssignFormTeacher from '../modals/assignFormTeacherModal';
import useFormTeacherAssign from './hooks/useFormTeacherAssign';
import { IClassInfo, IStaffDto, ISubject } from './interface';

const Portrait = styled.div`
  background-color: ${Theme.PrimaryGrey};
  background-image: url(${(props) => props.src});
  background-position: center;
  background-size: cover;
  border: none;
  border-radius: 13px;
  width: 205px;
  height: 250px;
  display: block;
  ${(props) => props.theme.Elevate.high};
`;

const Badge = styled.span`
  display: inline-block;
  box-sizing: border-box;
  vertical-align: middle;
  padding: 3px;
  border-radius: 3px;
  background: ${(props) =>
    props.color ? lighten(0.4, props.color) : lighten(0.4, Theme.PrimaryFade)};
  color: ${(props) => (props.color ? props.color : Theme.PrimaryFade)};

  &:hover {
    opacity: 0.8;
  }
`;

const Pill = styled.span`
  align-items: center;
  font-family: 'Open Sans', Arial, Verdana, sans-serif;
  font-weight: bold;
  font-size: 11px;
  display: inline-block;
  height: auto;
  white-space: nowrap;
  width: auto;

  background: ${(props) =>
    props.color ? lighten(0.4, props.color) : lighten(0.4, Theme.PrimaryFade)};
  color: ${(props) => (props.color ? props.color : Theme.PrimaryFade)};

  position: relative;
  border-radius: 5px;
  line-height: 1;
  overflow: hidden;
  padding: 0px 8px;
  text-overflow: ellipsis;
  line-height: 1.25rem;
  color: #595959;

  word-break: break-word;
`;

interface IProps {
  formTeacherModal: boolean;
  handleFormTeacherModal: (data: any) => void;
  teachers: IStaffDto[];
  fetchTeachers: () => void;
  classInfo: IClassInfo;
  assignFormTeachers: (data: any) => void;
  buttonLoading: boolean;
  levelSubjects: ISubject[];
  assingFormTeacher: boolean;
  armId: string;
  levelId: string;
  termId: string;
}

const FormTeacher = ({
  formTeacherModal,
  handleFormTeacherModal,
  teachers,
  fetchTeachers,
  classInfo,
  assignFormTeachers,
  buttonLoading,
  levelSubjects,
  assingFormTeacher,
  armId,
  levelId,
  termId,
}: IProps) => {
  const modalProps = {
    teachers,
    formTeacherModal,
    fetchTeachers,
    assignFormTeachers,
    classInfo,
    buttonLoading,
  };

  const data = {
    teacher_id: classInfo?.main_form_teacher?.staff_id,
    photo: classInfo?.main_form_teacher?.profile_url,
    name: classInfo?.main_form_teacher?.full_name,

    assistant_teacher_id: classInfo?.assistant_form_teacher?.staff_id,
    assistant_photo: classInfo?.assistant_form_teacher?.profile_url,
    assistant_name: classInfo?.assistant_form_teacher?.full_name,
  };

  const formTeacher = classInfo?.main_form_teacher;
  const assistantFormTeacher = classInfo?.assistant_form_teacher;

  const subjectTeachers = (
    (levelSubjects || [])?.map((sub) => sub?.subject_teachers) || []
  )?.flat();

  const formTeacherSubjects = subjectTeachers?.filter((obj) => obj.full_name === data.name);
  const assistantTeacherSubjects = subjectTeachers?.filter(
    (obj) => obj.full_name === data.assistant_name,
  );

  const dispatch = useDispatch();

  const { loading, assignTeacher } = useFormTeacherAssign();

  const { term: prevTerm } = usePreviousTermGet({
    lastOfPreviousSession: false,
  });

  const { classInfo: prevClassInfo } = useClassInformationGet({
    classLevelId: levelId,
    armId,
    termId: prevTerm?.id,
  });

  const loadFromPreviousTerm = () => {
    const data = {
      class_level_id: levelId,
      arm_id: armId,
      term_id: termId,
      main_form_teacher_id: prevClassInfo?.main_form_teacher?.id || '',
      assistant_form_teacher_id: prevClassInfo?.assistant_form_teacher?.id || '',
    };
    assignTeacher(data, ({ main_form_teacher, assistant_form_teacher }) =>
      dispatch(handleEditClassInfo({ main_form_teacher, assistant_form_teacher })),
    );
  };

  const currentTerm = useSelector(selectCurrentTerm);

  const showPreviousTermLoadButton =
    prevTerm.id !== currentTerm &&
    (!!prevClassInfo?.main_form_teacher || !!prevClassInfo?.assistant_form_teacher) &&
    !formTeacher;

  return (
    <Box>
      {formTeacher ? (
        <Box>
          <Grid default="1fr 1fr" md="1fr f1r" sm="1fr" gap="40px">
            <Box round style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box
                height="80px"
                background={lighten(0.28, Theme.PrimaryGrey)}
                style={{ borderRadius: `${Theme.PrimaryRadius} ${Theme.PrimaryRadius} 0 0` }}
                align="right"
                pad="10px 30px 0"
              >
                <PermissionChecker permission={assingFormTeacher}>
                  <Box margin="10px 0">
                    <Box>
                      <Button
                        color={Theme.PrimaryFontColor}
                        height={35}
                        onClick={() => handleFormTeacherModal(!formTeacherModal)}
                      >
                        <Text size="11px">Change Form Teacher</Text>
                      </Button>
                    </Box>
                  </Box>
                </PermissionChecker>
              </Box>
              <Box pad="30px 30px 0">
                <Box margin="-60px 0 0" display="flex" style={{ alignItems: 'center' }}>
                  <Box>
                    <Avatar round src={data.photo} size="140px" name={data.name} />
                  </Box>
                  <Box margin="30px 0 0 15px">
                    <Pill color={Theme.PrimaryColor}>Form Teacher</Pill>
                    <Spacer space="5" />
                    <Text block size="16px" style={{ fontWeight: '600', marginRight: '10px' }}>
                      {data.name}
                    </Text>
                    <Spacer space="5" />
                    <Text block>{data.teacher_id}</Text>
                  </Box>
                </Box>
                <Box margin="15px 0 0">
                  <Text size="14px" style={{ fontWeight: '600' }}>
                    Subject(s)
                  </Text>
                  <Box>
                    {formTeacherSubjects.length > 0 ? (
                      formTeacherSubjects.map((item) => (
                        <Tag
                          solid
                          small
                          color={stringToHslColor('English language', 70, 80)}
                          fontColor={stringToHslColor('English language', 50, 30)}
                          spaceRight
                          style={{ marginTop: '10px', marginBottom: '10px' }}
                        >
                          <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                            {formTeacherSubjects ? item.subject_name : '--/--'}
                          </Text>
                        </Tag>
                      ))
                    ) : (
                      <Box margin="10px 0">
                        <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                          No subject assigned
                        </Text>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>
            {assistantFormTeacher && (
              <Box round style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Box
                  height="80px"
                  background={lighten(0.28, Theme.PrimaryGrey)}
                  style={{ borderRadius: `${Theme.PrimaryRadius} ${Theme.PrimaryRadius} 0 0` }}
                  align="right"
                  pad="10px 30px 0"
                >
                  <PermissionChecker permission={assingFormTeacher}>
                    <Box margin="10px 0">
                      <Button
                        color={Theme.PrimaryFontColor}
                        height={35}
                        onClick={() => handleFormTeacherModal(!formTeacherModal)}
                      >
                        <Text size="11px">Change Assistant Form Teacher</Text>
                      </Button>
                    </Box>
                  </PermissionChecker>
                </Box>
                <Box pad="30px 30px 20px">
                  <Box margin="-60px 0 0" display="flex" style={{ alignItems: 'center' }}>
                    <Box>
                      <Avatar
                        round
                        src={data.assistant_photo}
                        size="140px"
                        name={data.assistant_name}
                      />
                    </Box>
                    <Box margin="30px 0 0 15px">
                      <Pill color={Theme.PrimaryOrange}>Assistant Form Teacher</Pill>
                      <Spacer space="5" />
                      <Text block size="16px" style={{ fontWeight: '600', marginRight: '10px' }}>
                        {data.assistant_name}
                      </Text>
                      <Spacer space="5" />
                      <Text block>{data.assistant_teacher_id}</Text>
                    </Box>
                  </Box>
                  <Box margin="15px 0 0">
                    <Text size="14px" style={{ fontWeight: '600' }}>
                      Subject(s)
                    </Text>
                    <Box>
                      {assistantTeacherSubjects.length > 0 ? (
                        assistantTeacherSubjects.map((item) => (
                          <Tag
                            solid
                            small
                            color={stringToHslColor('English language', 70, 80)}
                            fontColor={stringToHslColor('English language', 50, 30)}
                            spaceRight
                            style={{ marginTop: '10px', marginBottom: '10px' }}
                          >
                            <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                              {item.subject_name}
                            </Text>
                          </Tag>
                        ))
                      ) : (
                        <Box margin="10px 0">
                          <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                            No subject assigned
                          </Text>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}
          </Grid>
        </Box>
      ) : (
        <Box width="100%">
          <Box
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            {showPreviousTermLoadButton && (
              <Button
                height={37}
                color={Theme.PrimaryFontColor}
                fontColor="#fff"
                progress={loading}
                onClick={loadFromPreviousTerm}
              >
                <Text>Load from previous term</Text>
              </Button>
            )}
          </Box>
          <CustomEmptyState
            image={EmptyStateImg}
            title="There are currently no form teachers assigned."
            action={
              <Box align="center">
                <Button
                  width={200}
                  spaceRight
                  onClick={() => handleFormTeacherModal(!formTeacherModal)}
                >
                  Assign Form Teacher
                </Button>
              </Box>
            }
          />
        </Box>
      )}

      <AssignFormTeacher
        open={formTeacherModal}
        close={() => handleFormTeacherModal(false)}
        {...modalProps}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  formTeacherModal: selectFormTeacherModal,
  teachers: selectTeachers,
  classInfo: selectClassInfo,
  buttonLoading: selectButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  handleFormTeacherModal: (formTeacherModal) =>
    dispatch(handleAssignFormTeacherModal(formTeacherModal)),
  fetchTeachers: () => dispatch(fetchAllTeachersStart()),
  assignFormTeachers: (data) => dispatch(assignFormTeachersStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(FormTeacher);
