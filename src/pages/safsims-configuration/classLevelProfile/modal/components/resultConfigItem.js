import { Box, CheckBoxTree } from '@flexisaf/flexibull2';
import { useEffect, useState } from 'react';

const ResultConfigItem = ({ nodes, handleChange, payload, setPayload }) => {
  const defaultState = payload.filter((x) => x.id === nodes.value);
  const stringified = defaultState.map((x) => JSON.stringify(x));
  const [data, setData] = useState(stringified);

  useEffect(() => {
    setData(stringified);
  }, [payload]);

  return (
    <>
      <Box key={nodes.value} width="100%">
        <CheckBoxTree
          nodes={[nodes]}
          onDataChange={(result) => {
            setData(result);
            handleChange(result, nodes.value);
          }}
          checked={data}
        />
      </Box>
    </>
  );
};

export default ResultConfigItem;
