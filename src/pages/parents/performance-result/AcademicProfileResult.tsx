import { Box, Button, Loader, Select } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import useStudentClassGet from 'general-hooks/useStudentClassGet';
import { AcademicProfileDisplay } from 'pages/safsims-configuration/classArmProfile/projection/report/AcademicProfileReport';
import useAcademicProfileConfig from 'pages/safsims-configuration/classLevelProfile/hooks/useAcademicProfileConfig';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { SelectOptionType } from 'utils/types';

type AcademicProfileResultProps = {
  studentId: string;
};

const AcademicProfileResult = ({ studentId }: AcademicProfileResultProps) => {
  const { sessionValue, selectedTerm, loading, groupedTermsBySessions, setSessionValue } =
    useGroupTermsBySessions({});

  const { studentInfo, loadingStudent } = useStudentInfoByTermGet({
    termId: sessionValue?.value?.term_id,
    studentId: studentId,
  });

  // ######   S T A R T  : F E T C H  S T U D E N T   C L A S S    L O G I C
  const [selectedClass, setSelectedClass] = useState<SelectOptionType | null>(null);

  useEffect(() => {
    if (studentInfo?.class_level_name && studentInfo?.class_level_id) {
      setSelectedClass({
        label: studentInfo?.class_level_name ?? '',
        value: studentInfo?.class_level_id,
      });
    }
  }, [studentInfo?.class_level_id, studentInfo?.class_level_name]);

  const {
    loadingFetch: loadingStudentClasses,
    fetchStudentClasses,
    classList,
  } = useStudentClassGet();

  useEffect(() => {
    if (studentId && sessionValue?.value?.session?.id) {
      fetchStudentClasses({
        sessionId: sessionValue?.value?.session?.id,
        studentId,
      });
    }
  }, [fetchStudentClasses, sessionValue?.value?.session?.id, studentId]);
  // ######   E N D  : F E T C H  S T U D E N T   C L A S S    L O G I C

  // ######   S T A R T  : F E T C H   T E M P L A T E   L O G I C
  const [selectedTemplate, setSelectedTemplate] = useState<SelectOptionType>(null);
  const { loadingFetch, fetchClassLevelAcademicProfileConfig, allAcademicProfile } =
    useAcademicProfileConfig();

  const onFetchTemplateList = useCallback(
    async (payload: { classLevelId: string; sessionId: string }) => {
      const { success, response } = await fetchClassLevelAcademicProfileConfig(payload);

      if (success && response) {
        setSelectedTemplate({
          label: response[0]?.title ?? '',
          value: response[0]?.id,
          extra: response[0],
        });
      }
    },
    [fetchClassLevelAcademicProfileConfig],
  );

  useEffect(() => {
    if (selectedClass?.value && sessionValue?.value?.session?.id) {
      onFetchTemplateList({
        classLevelId: selectedClass?.value,
        sessionId: sessionValue?.value?.session?.id,
      });
    }
  }, [selectedClass?.value, onFetchTemplateList, sessionValue?.value?.session?.id]);
  // ######   E N  D  : F E T C H   T E M P L A T E   L O G I C

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

  return (
    <div>
      <Box pad="20px 0" display="flex" style={{ gap: '10px' }}>
        <Box>
          <Select
            label="Session"
            placeholder="Select session..."
            isLoading={loading}
            options={Object?.entries(groupedTermsBySessions)?.map(([sessionId, session]) => ({
              label: sessionId,
              value: session ? session[0] : {},
            }))}
            value={sessionValue}
            onChange={(value) => {
              setSelectedTemplate(null);
              setSessionValue(value);
            }}
          />
        </Box>

        {classList?.length > 1 ? (
          <Box>
            <Select
              isLoading={loadingStudentClasses}
              label="Classes"
              placeholder="Select class..."
              options={classList?.map((c) => ({
                label: c?.class_level?.name,
                value: c?.class_level?.id,
              }))}
              value={selectedClass}
              onChange={(value) => setSelectedClass(value)}
            />
          </Box>
        ) : null}

        <Select
          label="Template"
          isLoading={loadingFetch}
          options={allAcademicProfile?.map((item) => ({
            label: item?.title,
            value: item?.id,
            extra: item,
          }))}
          value={selectedTemplate}
          onChange={(value) => setSelectedTemplate(value)}
        />

        {selectedTemplate?.value && (
          <Button
            color={Theme.PrimaryWhite}
            fontColor={Theme.PrimaryFontColor}
            onClick={() => handlePrint()}
            style={{ marginLeft: 'auto', background: '#e8e8ef', color: Theme.PrimaryFontColor }}
          >
            <i className="saf-printer" /> Download
          </Button>
        )}
      </Box>

      {loadingStudent ? (
        <Box pad="20px" display="flex">
          <Loader style={{ margin: 'auto' }} />
        </Box>
      ) : (
        <Box>
          {selectedTemplate?.value ? (
            <Box
              style={{
                border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                borderRadius: Theme.SecondaryRadius,
              }}
              ref={componentRef}
            >
              <AcademicProfileDisplay
                studentInfo={studentInfo}
                templateId={selectedTemplate?.value}
                termId={selectedTerm?.value?.term_id}
              />
            </Box>
          ) : null}
        </Box>
      )}
    </div>
  );
};

export default AcademicProfileResult;
