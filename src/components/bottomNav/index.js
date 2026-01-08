import { Box, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';

const BottomNavWrapper = styled.div`
  position: fixed;
  z-index: 10;
  bottom: 0px;
  left: 0px;
  height: 80px;
  width: 100%;

  & .navItem {
    color: ${Theme.PrimaryFontColor} !important;
    &.active {
      color: ${Theme.PrimaryColor};
      border-top: 2px solid ${Theme.PrimaryColor};
    }
    & .active {
      color: ${Theme.PrimaryColor};
    }
  }
`;

const NavItem = ({ isActive, link, icon, label, name, onClick }) => {
  return (
    <Box
      vAlign
      height="80px"
      background="#fff"
      align="center"
      style={{ justifyContent: 'center' }}
      onClick={useCallback(() => onClick(name), [name, onClick])}
      className={`navItem ${isActive ? 'active' : ''}`}
    >
      <NavLink to={link}>
        <Box>
          <Text size="22px">
            <i className={icon} />
          </Text>
          <Spacer space={5} />
          <Text block size="11px">
            {label}
          </Text>
        </Box>
      </NavLink>
    </Box>
  );
};

const BottomNav = ({ navItems, ...props }) => {
  const location = useLocation();

  return (
    <BottomNavWrapper {...props}>
      <Grid sm="1fr 1fr 1fr" gap="0">
        {navItems.map((item) => {
          // Check if current path starts with the item's link (for nested routes)
          const isActive = location.pathname.startsWith(item.link);
          return <NavItem key={item.name} onClick={() => {}} isActive={isActive} {...item} />;
        })}
      </Grid>
    </BottomNavWrapper>
  );
};

export default BottomNav;
