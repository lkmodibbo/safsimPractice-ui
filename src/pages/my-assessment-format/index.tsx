import { Box, Grid, Input, PageTitle, Select, Spacer, Text } from '@flexisaf/flexibull2';
import EmptySVG from 'assets/structure.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentStaffSubjects } from 'redux/users/selectors';
import styled, { css } from 'styled-components';
import { SelectOptionType } from 'utils/types';
import { AssessmentBreakdown } from './assessmentBreakdown';

const Wrapper = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  position: relative;
  padding: 15px;
  overflow: hidden;
  transition: border 1s;
  cursor: pointer;
  margin-bottom: 10px;

  &:hover {
    border: 1px solid ${Theme.PrimaryFontColor};
  }

  ${(props) =>
    props.Active &&
    css`
      border: 2px solid ${Theme.PrimaryColor};
      box-shadow: 0 4px 10px #bfd8fc;

      &:hover {
        border: 2px solid ${Theme.PrimaryColor};
        background-color: #fafafa;
      }
    `}

  img {
    transform: rotate(-35deg);
    position: absolute;
    top: 35px;
    right: -20px;
    filter: grayscale(100%);
    ${(props) =>
      props.Active &&
      css`
        filter: grayscale(0%);
      `}
  }
`;

const SubBreakdown = styled.ol`
  width: 85%;
  max-width: 700px;
  margin-left: 20px;
  margin-right: auto;
  margin-top: 0px;
  display: flex;
  flex-direction: column;
  padding: 20px 0 5px 32px;
  border-left: 1px solid ${Theme.PrimaryBorderColor};
  /* font-size: 1.125rem; */
  background-color: #fafafa;

  & .timeline-item {
    display: flex;
    gap: 5px;

    & + * {
      margin-top: 24px;
    }

    & .new-comment {
      width: 100%;
    }
    & .timeline-item-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      margin-left: -52px;
      flex-shrink: 0;
      overflow: hidden;
    }
  }
`;

const SubjAssesWrapper = (props) => {
  const [isActive, setIsActive] = useState<boolean>(false);

  return (
    <Wrapper {...props} Active={props.Active}>
      <Grid default="auto max-content" alignItems="center">
        <Box>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            {' '}
            {props.subject}{' '}
          </Text>
          <Spacer space={5} />
          <Text block> {props.description} </Text>
        </Box>
        <Box>
          <Text size={Theme.H5}>
            <span className="saf-arrow-right-3" />
          </Text>
        </Box>
      </Grid>
      {/* <Box margin="15px 0 0">
        <Text block size="14px">
          {' '}
          {props.formatName}{' '}
        </Text>
        <Text color={Theme.PrimaryGrey}>Assessment format</Text>
      </Box> */}
      <img src={EmptySVG} />
    </Wrapper>
  );
};

const MyAssessmentFormat = () => {
  const [collapse, setCollapse] = useState<boolean>(false);
  const [display, setDisplay] = useState<boolean>(false);

  const [search, setSearch] = useState('');
  const subject_teachers = useSelector(selectCurrentStaffSubjects);
  const [subjectList, setSubjectList] = useState<SelectOptionType[]>([]);
  const [classList, setClassList] = useState<SelectOptionType[]>([]);

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>();
  const [selectedClass, setSelectedClass] = useState<SelectOptionType>();

  useEffect(() => {
    const class_list: SelectOptionType[] = [];
    const subject_list: SelectOptionType[] = [];

    subject_teachers.forEach((item) => {
      const subjectDetail = {
        label: `${item?.subject_name}`,
        value: item?.subject_id,
        extra: {
          armId: item?.class_information?.arm?.id,
          classLevelId: item?.class_information?.class_level?.id,
          classLevelName: item?.class_information?.class_level?.name,
          armName: item?.class_information?.arm?.name,
          subjectName: item?.subject_name,
        },
      };
      subject_list.push(subjectDetail);

      const armId = item?.class_information?.arm?.id;
      const classId = item?.class_information?.class_level?.id;
      if (!class_list?.find((item) => item?.value === `${classId}-${armId}`)) {
        class_list.push({
          label: `${item?.class_information?.class_level?.short_name} ${item?.class_information?.arm?.name}`,
          value: `${classId}-${armId}`,
        });
      }
    });

    setSubjectList(subject_list);
    setClassList(class_list);
  }, [setSubjectList, setClassList, subject_teachers]);

  const filteredSubject = subjectList?.filter((item) => {
    if (search) {
      if (item?.label?.toLocaleUpperCase().includes(search.toLocaleUpperCase())) {
      } else {
        return false;
      }
    }

    if (selectedClass?.value) {
      if (`${item?.extra?.classLevelId}-${item?.extra?.armId}` === selectedClass?.value) {
        return true;
      }
      return false;
    }
    return true;
  });

  return (
    <Box>
      <PageTitle>
        <Text size={Theme.H6}>My Assessment Format</Text>
      </PageTitle>
      <Box height="100%" margin="-20px 0 0 0">
        <Grid default="max-content auto" gap="0px">
          <Box
            height="100%"
            width="auto"
            style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Box pad="10px 28px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Grid default="max-content max-content">
                <Input
                  width={150}
                  iconLeft="saf-search-normal-1"
                  placeholder="Search subject"
                  onChange={(e) => setSearch(e?.target?.value)}
                />
                <Select
                  placeholder="Select class"
                  options={classList}
                  width={130}
                  onChange={(value) => setSelectedClass(value)}
                />
              </Grid>
            </Box>
            <Box
              pad="10px 28px"
              height="100%"
              style={{ overflowY: 'scroll', maxHeight: 'calc(100vh - 143px)' }}
            >
              {filteredSubject?.map((subject, index) => {
                return (
                  <SubjAssesWrapper
                    key={index}
                    subject={subject?.label}
                    description={`${subject?.extra?.classLevelName} ${subject?.extra?.armName}`}
                    formatName="Senior secondary format"
                    Active={
                      `${selectedSubject?.value}-${selectedSubject?.extra?.classLevelName}-${selectedSubject?.extra?.armName}` ===
                      `${subject?.value}-${subject?.extra?.classLevelName}-${subject?.extra?.armName}`
                    }
                    onClick={() => setSelectedSubject(subject)}
                  />
                );
              })}
            </Box>
          </Box>
          <Box>
            {selectedSubject?.value ? (
              <AssessmentBreakdown subject={selectedSubject} />
            ) : (
              <CustomEmptyState
                image={EmptySVG}
                title="No subject selected"
                info="Select a subject from the list to your left to create more assessment breakdown"
              />
            )}
          </Box>
        </Grid>
      </Box>
    </Box>
  );
};

export default MyAssessmentFormat;
