import { AttendanceConfigDto, AttendanceConfigRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAttendanceConfigsForList = (rows: { classLevelId: string; termId: string }[]) => {
  const [configs, setConfigs] = useState<Record<string, AttendanceConfigDto>>({});
  const [loading, setLoading] = useState<boolean>(false);
  // Used to trigger re-fetch from outside
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // 🔁 Used to refetch specific configs (after update, etc.)
  const refreshConfigs = useCallback(
    async (updatedRows: { classLevelId: string; termId: string }[]) => {
      try {
        const results = await Promise.all(
          updatedRows.map(async ({ classLevelId, termId }) => {
            const data = await apiWrapper(() =>
              AttendanceConfigRestControllerService.getAttendanceConfigForClassLevelUsingGet({
                classLevelId,
                termId,
              }),
            );
            return {
              key: `${classLevelId}_${termId}`,
              data,
            };
          }),
        );

        setConfigs((prev) => {
          const updated = { ...prev };
          results.forEach(({ key, data }) => {
            updated[key] = data;
          });
          return updated;
        });
      } catch (error) {
        handleError(error);
      }
    },
    [],
  );

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);

      try {
        const results = await Promise.all(
          rows.map(async ({ classLevelId, termId }) => {
            const data = await apiWrapper(() =>
              AttendanceConfigRestControllerService.getAttendanceConfigForClassLevelUsingGet({
                classLevelId,
                termId,
              }),
            );
            return {
              key: `${classLevelId}_${termId}`,
              data,
            };
          }),
        );

        const configMap: Record<string, AttendanceConfigDto> = {};
        results.forEach(({ key, data }) => {
          configMap[key] = data;
        });

        setConfigs(configMap);
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    };

    if (rows.length) {
      fetchAll();
    }
  }, [rows, refreshTrigger]);

  const refreshAllConfigs = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return { loading, configs, refreshConfigs, refreshAllConfigs };
};
