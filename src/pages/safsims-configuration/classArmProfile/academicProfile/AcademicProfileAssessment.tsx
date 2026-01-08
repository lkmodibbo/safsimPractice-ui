import { Box, Input, Loader, Select, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { ClassLevelDto, ClassMemberDto } from 'generated';
import useAcademicProfileConfig from 'pages/safsims-configuration/classLevelProfile/hooks/useAcademicProfileConfig';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentSession } from 'redux/configuration/selector';
import { SelectOptionType } from 'utils/types';
import { mobileMaxWidth, nameOrder } from 'utils/utils';
import { StudentBox } from '../styles';
import { ResultBookLayout } from '../styles/result';
import StudentAssessment from './StudentAssessment';

type AcademicProfileAssessmentProps = {
  classMembers: ClassMemberDto[];
  classLevel: ClassLevelDto | undefined;
};

const AcademicProfileAssessment = ({
  classMembers,
  classLevel,
}: AcademicProfileAssessmentProps) => {
  const currentSession = useSelector(selectCurrentSession);

  // Check if the device is mobile
  const isMobile = mobileMaxWidth > window?.screen?.width;

  // ######   S T A R T  : S T U D E N T     L I S T    L O G I C
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const students = useMemo(
    () =>
      classMembers?.map((classMember) => {
        return {
          id: classMember.student_dto?.id,
          name: nameOrder({ data: classMember?.student_dto }),
          code: classMember?.student_dto?.student_id,
          photo: classMember?.student_dto?.profile_pic,
        };
      }),
    [classMembers],
  );

  const modiStudents = students?.filter((item) => {
    if (search) {
      const exist = item?.name?.toLocaleLowerCase()?.includes(search?.toLocaleLowerCase());
      return exist;
    } else {
      return true;
    }
  });

  const onNextStudent = (studentId) => {
    const studentCount = modiStudents?.length;
    const currentIndex = modiStudents?.findIndex((item) => item?.id === studentId);
    const nextIndex = currentIndex + 1;
    if (studentCount > 1) {
      if (currentIndex > -1 && nextIndex !== studentCount) {
        setSelectedStudent(modiStudents[nextIndex]);
      } else {
        setSelectedStudent(modiStudents[0]);
      }
    }
  };
  // ######   E N D  : S T U D E N T     L I S T    L O G I C

  // ######   S T A R T  : T E M P L A T E    L O G I C
  const [selectedTemplate, setSelectedTemplate] = useState<SelectOptionType | null>(null);
  const {
    fetchSingleAcademicProfileConfig,
    loadingFetch,
    singleAcademicProfile,
    fetchClassLevelAcademicProfileConfig,
    allAcademicProfile,
  } = useAcademicProfileConfig();

  useEffect(() => {
    if (classLevel?.id) {
      fetchClassLevelAcademicProfileConfig({
        classLevelId: classLevel?.id,
        sessionId: currentSession,
      });
    }
  }, [classLevel?.id, currentSession, fetchClassLevelAcademicProfileConfig]);

  useEffect(() => {
    if (allAcademicProfile?.length > 0) {
      setSelectedTemplate({
        label: allAcademicProfile[0]?.title ?? '',
        value: allAcademicProfile[0]?.id,
        extra: allAcademicProfile[0],
      });
    }
  }, [allAcademicProfile]);

  useEffect(() => {
    if (selectedTemplate?.value) {
      fetchSingleAcademicProfileConfig(selectedTemplate?.value);
    }
  }, [selectedTemplate?.value, fetchSingleAcademicProfileConfig]);
  // ######   E N D  : T E M P L A T E    L O G I C

  return (
    <div>
      <Box pad="10px 0">
        <Select
          label="Template"
          placeholder="Select template..."
          options={allAcademicProfile?.map((item) => ({
            label: item?.title,
            value: item?.id,
            extra: item,
          }))}
          value={selectedTemplate?.value ? selectedTemplate : null}
          onChange={(value) => setSelectedTemplate(value)}
        />
      </Box>
      {isMobile && selectedStudent?.id ? (
        <div
          onClick={() => setSelectedStudent(null)}
          style={{ padding: '10px 0', textDecoration: 'underline', cursor: 'pointer' }}
        >
          <i className="saf-arrow-left" />
          Back to student list
        </div>
      ) : null}

      <Box pad="20px 0">
        <ResultBookLayout>
          <div className="gb_area" style={isMobile ? { gridTemplateColumns: 'auto' } : {}}>
            {isMobile && selectedStudent?.id ? null : (
              <div className="gb_leftpane">
                <div className="gb_title">
                  <Text size="14px">Students</Text>
                </div>
                <div className="gb_search">
                  <Input
                    type="search"
                    block
                    placeholder="Search Students"
                    onChange={(e) => {
                      e?.stopPropagation();
                      setSearch(e.target.value);
                    }}
                  />
                </div>
                <div className="gb_scroll">
                  {modiStudents
                    ?.sort((a, b) => a.name.localeCompare(b.name))
                    ?.map((elem, index) => {
                      return (
                        <StudentBox
                          name={elem.name}
                          code={elem.code}
                          key={elem.code}
                          photo={elem.photo}
                          onClick={() => setSelectedStudent(elem)}
                          active={selectedStudent?.id === elem.id}
                          pale
                        />
                      );
                    })}
                </div>
              </div>
            )}
            {!isMobile || selectedStudent?.id ? (
              <div className="gb_assess">
                {loadingFetch ? (
                  <Box pad="50px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <>
                    {selectedStudent?.id && singleAcademicProfile?.id && classLevel?.id ? (
                      <Fragment>
                        <StudentAssessment
                          student={selectedStudent}
                          template={singleAcademicProfile}
                          classLevelId={classLevel?.id}
                          onNext={(id) => onNextStudent(id)}
                          isMobile={isMobile}
                        />
                      </Fragment>
                    ) : (
                      <CustomEmptyState
                        image={StudentEmpty}
                        title={allAcademicProfile?.length < 1 ? 'No template.' : 'Select a Student'}
                        info={
                          allAcademicProfile?.length < 1
                            ? 'No template is configured for this level.'
                            : 'Select a student from the list to the left to view records'
                        }
                      />
                    )}
                  </>
                )}
              </div>
            ) : null}
          </div>
        </ResultBookLayout>
      </Box>
    </div>
  );
};

export default AcademicProfileAssessment;
