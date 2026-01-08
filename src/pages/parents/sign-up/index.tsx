import {
  Avatar,
  Box,
  Button,
  Grid,
  Input,
  RadioButton,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import LogoSM from 'assets/logo-sm.png';
import Pattern1 from 'assets/pattern-1.svg';
import Pattern2 from 'assets/pattern-2.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PhoneNumberInput from 'components/Input/PhoneInput';
import { Theme } from 'config/theme';
import useAllStudentsGet from 'general-hooks/useAllStudentsGet';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import { ParentStudentRelationshipRequest } from 'generated/models/ParentStudentRelationshipRequest';
import { StudentDto } from 'generated/models/StudentDto';
import localforage from 'localforage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { logoutUser } from 'redux/users/actions';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { nameOrder } from 'utils/utils';
import SelectedStudent from './component/SelectedStudent';
import useParentSignup from './hooks/useParentSignup';
import SignUpSuccessModal from './modals/SignUpSuccessModal';

const Divider = styled.div`
  margin: auto;
  margin-top: 80px;
  width: 80%;
  position: relative;

  & .line {
    overflow: hidden;
    height: 20px;

    &::after {
      content: '';
      display: block;
      margin: -25px auto 0;
      width: 100%;
      height: 25px;
      border-radius: 125px/12px;
      box-shadow: 0 0 8px ${Theme.PrimaryGrey};
    }
  }
`;
const SectionBubble = styled.div`
  height: 45px;
  width: 45px;
  background-color: ${Theme.PrimaryBorderColor};
  border-radius: 100px;
  color: ${Theme.PrimaryFontColor};
  font-size: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  bottom: 100%;
  margin-bottom: -23px;
  left: 50%;
  margin-left: -30px;
`;

interface IValues {
  phone: string;
  gender: 'FEMALE' | 'MALE' | undefined;
  first_name: string;
  last_name: string;
  email: string;
}

const SignUp = () => {
  const dispatch = useDispatch();

  const checkStatus = useCallback(async () => {
    const token = await localforage.getItem('access_token');
    if (token) {
      localforage.setItem('refresh_token', '');
      localforage.setItem('access_token', '');
      dispatch(logoutUser());
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }
  }, [dispatch]);

  const { students, loadingStudents, setSearchText, searchText, setLimit } = useAllStudentsGet();

  useEffect(() => {
    checkStatus();
    setLimit(50);
  }, [checkStatus, setLimit]);

  const width = useBreakpointValue({ base: '90vw', md: '50vw' });
  const { schoolInfo, loadingSchoolInfo } = useSchoolInfoGet();
  const info = schoolInfo?.basic_school_information_dto;

  const [linkedStudents, setLinkedStudents] = useState<ParentStudentRelationshipRequest[]>([]);

  const options = useMemo(
    () =>
      students.filter((item) => {
        const query = searchText.toLowerCase();
        return (
          (item.first_name?.toLowerCase()?.includes(query) ||
            item.surname?.toLowerCase()?.includes(query) ||
            item.other_names?.toLowerCase()?.includes(query) ||
            item.student_id?.toLowerCase()?.includes(query)) &&
          !!!linkedStudents.find((stud) => stud.student_id === item.id)
        );
      }),
    [students, searchText, linkedStudents],
  );

  const { startSignUp, loading } = useParentSignup();

  const [selectedStudent, setSelectedStudent] = useState<any>(undefined);
  const [relationship, setRelationship] = useState<SelectOptionType>(null);

  const onRemove = (id: string) => {
    setLinkedStudents((prev) => prev.filter((student) => student.student_id !== id));
  };

  const addToList = () => {
    if (relationship && selectedStudent) {
      const child: StudentDto = selectedStudent?.label?.props?.value;
      const relationship_type = relationship?.value;
      const request: ParentStudentRelationshipRequest = {
        arm_name: child.arm_name,
        class_level_name: child.class_level_name,
        first_name: child.first_name,
        last_name: child.surname,
        relationship_type,
        student_id: child.id,
        student_school_id: child.student_id,
        profile_pic: child.profile_pic,
      };
      setLinkedStudents((prev) => [...prev, request]);
      setSelectedStudent(null);
      setRelationship(null);
    }
  };

  const initialValues = {
    phone: '',
    gender: undefined,
    first_name: '',
    last_name: '',
    email: '',
  };

  const [values, setValues] = useState<IValues>(initialValues);

  const disabled =
    !values.email ||
    !values.first_name ||
    !values.last_name ||
    !values.gender ||
    !values.phone ||
    (values.phone?.length || 0) < 6 ||
    !linkedStudents.length;

  const handleChange = (e) => {
    const { value, name } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const reset = () => {
    setValues(initialValues);
    setLinkedStudents([]);
    setSelectedStudent(null);
    setRelationship(null);
  };

  const { isOpen, onClose, onOpen } = useDisclosure();

  return (
    <Box background={Theme.PrimaryFade} style={{ position: 'relative' }}>
      <Box margin="46px auto 100px" width={width} style={{ zIndex: '2', position: 'relative' }}>
        <Box align="center">
          <Avatar size="90px" src={info?.logo} round name={info?.school_name || ''} />
          <Spacer />
          <Box>
            <Text bold block size="15px">
              {info?.school_name}
            </Text>
            <Spacer />
            <Text block color={Theme.PrimaryGrey} size="13px">
              {info?.motto}
            </Text>
          </Box>

          <Spacer space={50} />
          <Text block bold size={width === '90vw' ? '20px' : '30px'}>
            Parent/Guardian Sign Up Form
          </Text>
          <Spacer />
          <Text size="13px" style={{ lineHeight: '24px' }}>
            Sign up to have access to your children’s information, performance report and a line of{' '}
            <br />
            communication to the school
          </Text>
        </Box>
        {/* personal & contact information */}
        <Box margin="60px auto" width={width}>
          <Box margin="0 0 60px" align="center">
            <Box pad="0 0 30px" align="center">
              <Divider>
                <div className="line"></div>
                <SectionBubble>
                  <i className="saf-tag-user" />
                </SectionBubble>
              </Divider>
            </Box>

            <Text block size="15px">
              Personal Information
            </Text>
            <Spacer />
            <Text color={Theme.PrimaryGrey}>Provide your personal and contact information</Text>
          </Box>

          <Box margin="auto" width="80%">
            <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr">
              <Input
                name="first_name"
                placeholder="e.g Kelvin"
                spaceRight
                label="FIRST NAME"
                required
                iconRight="saf-frame-1"
                height="48px"
                style={{ width: '100%' }}
                spaceBottom="40px"
                value={values.first_name}
                onChange={handleChange}
              />
              <Input
                name="last_name"
                placeholder="e.g Peters"
                spaceRight
                label="LAST NAME"
                required
                iconRight="saf-frame-1"
                height="48px"
                style={{ width: '100%' }}
                spaceBottom="40px"
                value={values.last_name}
                onChange={handleChange}
              />
              <Input
                placeholder="e.g kelvin.peters@gmail.com"
                spaceRight
                label="EMAIL ADDRESS"
                required
                iconRight="saf-sms"
                height="48px"
                style={{ width: '100%' }}
                spaceBottom="40px"
                name="email"
                value={values.email}
                onChange={handleChange}
              />
              <PhoneNumberInput
                width="100%"
                label="Active WhatsApp Number"
                required
                value={initialValues.phone || ''}
                onValueChange={(val) =>
                  setValues((prev) => ({
                    ...prev,
                    phone: val,
                  }))
                }
              />
              <Box margin="-20px 0 0">
                <Text block uppercase size="0.9em" style={{ fontWeight: '600' }}>
                  {' '}
                  GENDER{' '}
                </Text>
                <Box>
                  <Grid default="max-content max-content" sm="1fr 1fr">
                    <RadioButton
                      label="Female"
                      elevate="high"
                      thickness="1px"
                      style={{ marginLeft: '-2px' }}
                      checked={values.gender === 'FEMALE'}
                      onClick={(e) => {
                        e.stopPropagation();
                        setValues((prev) => ({
                          ...prev,
                          gender: 'FEMALE',
                        }));
                      }}
                    />
                    <RadioButton
                      label="Male"
                      elevate="high"
                      thickness="1px"
                      style={{ marginLeft: '-2px' }}
                      checked={values.gender === 'MALE'}
                      onClick={(e) => {
                        e.stopPropagation();
                        setValues((prev) => ({
                          ...prev,
                          gender: 'MALE',
                        }));
                      }}
                    />
                  </Grid>
                </Box>
              </Box>
            </Grid>
          </Box>
        </Box>

        {/* link children */}
        <Box margin="60px auto" width={width}>
          <Box margin="0 0 60px" align="center">
            <Box pad="0 0 30px" align="center">
              <Divider>
                <div className="line"></div>
                <SectionBubble>
                  <i className="saf-user-cirlce-add" />
                </SectionBubble>
              </Divider>
            </Box>
            <Text block size="15px">
              Link your child(ren) to your account
            </Text>
            <Spacer />
            <Text color={Theme.PrimaryGrey}>Select your child(ren) in the school </Text>
          </Box>

          <Box margin="auto" width="85%">
            <Grid default="1fr 1fr max-content" md="1fr 1fr max-content" sm="1fr">
              <Box>
                <Box margin="0 0 5px 0">
                  <Text block uppercase size="0.9em" style={{ fontWeight: '600' }}>
                    SELECT CHILD
                  </Text>
                  <Text style={{ textTransform: 'lowercase', fontWeight: '500' }}>
                    Search a child (type at least 3 characters)
                  </Text>
                </Box>
                <Select
                  spaceTop="8px"
                  spaceBottom={width === '90vw' ? '10px' : '0px'}
                  //   width={mobile ? '90vw' : 250}
                  style={{ width: width === '90vw' ? '100%' : '250px' }}
                  elementOptions={
                    searchText.length
                      ? options.map((student) => ({
                          label: `${nameOrder({ data: student })}`,
                          subText: `${student.class_level_name || ''} ${student.arm_name || ''}`,
                          iconRight: 'saf-frame-1',
                          value: student,
                        }))
                      : []
                  }
                  onChange={(e) => {
                    setSelectedStudent(e);
                  }}
                  value={selectedStudent}
                  onInputChange={(val) => {
                    if (val?.length) setSearchText(val);
                  }}
                />
              </Box>
              <Box>
                <Box margin="0 0 5px 0">
                  <Text block uppercase size="0.9em" style={{ fontWeight: '600' }}>
                    RELATIONSHIP
                  </Text>
                  <Text style={{ textTransform: 'lowercase', fontWeight: '500' }}>
                    Select your relationship to the child
                  </Text>
                </Box>
                <Select
                  spaceTop="8px"
                  spaceBottom
                  //   width={200}
                  style={{ width: width === '90vw' ? '100%' : '200px' }}
                  value={relationship}
                  onChange={(val) => setRelationship(val)}
                  options={[
                    {
                      label: 'Father',
                      value: 'FATHER',
                    },
                    {
                      label: 'Mother',
                      value: 'MOTHER',
                    },
                    {
                      label: 'Guardian',
                      value: 'GUARDIAN',
                    },
                  ]}
                />
              </Box>
              <Box>
                {' '}
                <Button
                  spaceLeft={width === '90vw' ? false : true}
                  iconLeft={<i className="saf-profile-add" />}
                  style={{
                    marginTop: width === '90vw' ? '-15px' : '43px',
                    marginBottom: width === '90vw' ? '15px' : '0px',
                    width: width === '90vw' ? '100%' : 'auto',
                  }}
                  onClick={() => addToList()}
                >
                  Add to list
                </Button>
              </Box>
            </Grid>

            <Box>
              {linkedStudents.length ? (
                <Grid
                  default="1fr 1fr"
                  md="1fr 1fr"
                  sm="1fr"
                  style={{ justifyContent: 'space-between' }}
                >
                  {linkedStudents.map((student) => (
                    <SelectedStudent
                      key={student.student_id}
                      student={student}
                      onRemove={() => onRemove(student.student_id || '')}
                    />
                  ))}
                </Grid>
              ) : (
                <CustomEmptyState image={EmptyStateImg} title="You haven't selected any student" />
              )}
            </Box>
          </Box>
        </Box>

        <Box margin="100px auto 60px" width={width === '90vw' ? '70vw' : '20vw'}>
          <Grid default="1fr 1fr" sm="1fr">
            <Button
              pale
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={() => {
                reset();
              }}
            >
              Reset form
            </Button>
            <Button
              color={Theme.PrimaryGreen}
              progress={loading}
              disabled={disabled}
              onClick={() => {
                startSignUp(
                  // @ts-ignore
                  {
                    ...values,
                    parent_student_relationship_list: linkedStudents,
                  },
                  () => {
                    reset();
                    onOpen();
                  },
                );
              }}
            >
              Submit
            </Button>
          </Grid>
        </Box>

        <Box align="center">
          <img src={LogoSM} />
          <Spacer />
          <Text block color={Theme.PrimaryGrey}>
            Powered by <b>SAFSIMS</b>
          </Text>
          <Spacer space={5} />
          <Text block color={Theme.PrimaryGrey}>
            Making learning and school administration easy.
          </Text>
        </Box>
      </Box>
      <img
        src={Pattern1}
        height={width === '90vw' ? '220px' : '503px'}
        style={{
          position: 'absolute',
          top: '200px',
          right: width === '90vw' ? '-120px' : '-200px',
          zIndex: 0,
        }}
      />
      <img
        src={Pattern2}
        height={width === '90vw' ? '220px' : '671px'}
        style={{
          position: 'absolute',
          top: width === '90vw' ? '600px' : '400px',
          left: width === '90vw' ? '-80px' : '-150px',
          zIndex: 0,
          display: width === '90vw' ? 'none' : 'block',
        }}
      />

      <SignUpSuccessModal isOpen={isOpen} onClose={onClose} />
    </Box>
  );
};

export default SignUp;
