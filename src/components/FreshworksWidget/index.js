import { SideLink } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { select_super_admin } from 'redux/privileges/selectors';
import { selectActiveUserType } from 'redux/users/selectors';

const FreshWorksWidget = () => {
  const userType = useSelector(selectActiveUserType);
  const superAdmin = useSelector(select_super_admin);
  const isSuperAdmin = userType === 'staff' && superAdmin;
  const widgetId = isSuperAdmin ? 849799888 : userType === 'parent' ? 849799888 : 849799888;
  const src = isSuperAdmin
    ? 'https://desk.zoho.com/portal/api/web/asapApp/975056000022881173?orgId=849799888'
    : userType === 'parent'
    ? 'https://desk.zoho.com/portal/api/web/asapApp/975056000022881173?orgId=849799888'
    : 'https://desk.zoho.com/portal/api/web/asapApp/975056000022881173?orgId=849799888';

  let zohodeskLauncher = document.getElementById('zohohc-asap-web-launcherbox');

  useEffect(() => {
    const btns = document.getElementsByClassName('launcher-button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].style.display = 'hidden';
    }
    // @ts-ignore
    window.fwSettings = {
      widget_id: widgetId,
    };
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    script.defer = true;
    document.head.appendChild(script);

    // @ts-ignore
    !(function () {
      // @ts-ignore
      if ('function' != typeof window.FreshworksWidget) {
        var n = function () {
          // @ts-ignore
          n.q.push(arguments);
        };
        // @ts-ignore
        (n.q = []), (window.FreshworksWidget = n);
      }
    })();

    // Add CSS to adjust Zoho chat widget position
    const style = document.createElement('style');
    style.textContent = `
          @media (max-width: 480px) {
            #zohohc-asap-web-launcherbox {
              bottom: 90px;
            }
            .zohohc-asap-launcherbox {
              bottom: 90px;
            }
            .zswebforms-container {
              bottom: 90px;
            }
          }
        `;
    document.head.appendChild(style);

    // @ts-ignore
    // FreshworksWidget?.('hide', 'launcher');
  }, [userType]);

  return (
    <SideLink>
      <a
        // @ts-ignore
        onClick={() => zohodeskLauncher?.click()}
        id="help-btn"
        style={{
          cursor: 'pointer',
          background: Theme.PrimaryFontColor,
          color: '#FFF',
        }}
      >
        <i className="saf-message-question" /> <span>Help</span>
      </a>
    </SideLink>
  );
};

export default FreshWorksWidget;
