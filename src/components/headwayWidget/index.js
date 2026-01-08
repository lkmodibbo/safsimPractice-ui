import React, { useEffect, useState } from 'react';
import { Box } from '@flexisaf/flexibull2';

const HeadWayWidget = () => {
  useEffect(() => {
    const script = document.createElement('script');
    script.async = false;
    script.src = 'https://cdn.headwayapp.co/widget.js';
    document.head.appendChild(script);
    const config = {
      selector: '.release-note',
      account: 'JmQ6VJ',
      callbacks: {
        onWidgetReady: function (widget) {
          const count = widget.getUnseenCount();
          if (count === 0) {
            const widgetItems = document.querySelectorAll('.HW_visible');
            widgetItems.forEach((item) => {
              item.style.visibility = 'hidden';
            });
          }
        },
      },
    };
    script.onload = function () {
      window.Headway.init(config);
    };
  });

  const onClick = () => {
    const widget = document.getElementById('HW_badge');
    if (widget) {
      widget.click();
    }
  };

  return (
    <Box
      display="flex"
      className="release-note"
      style={{ alignItems: 'center', cursor: 'pointer' }}
      onClick={onClick}
    >
      <span className="headway-badge" id="headway-badge">
        What's new
      </span>
    </Box>
  );
};

export default HeadWayWidget;
