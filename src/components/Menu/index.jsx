import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import { NavLinkStyle, VersionStyle, BurgerStyle, FixedMenu } from './menu.styles';
import { useState, useEffect } from 'react';
import { Link } from 'react-scroll';

function Menu({ data: { logoName, menuItems }, foldHeight }) {
  const [animateOnScroll, setAnimateOnScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () =>
      setAnimateOnScroll(Boolean(foldHeight) && window.scrollY >= foldHeight);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [foldHeight]);

  return (
    <Navbar
      bg="white"
      expand="lg"
      id="header-menu"
      css={animateOnScroll && FixedMenu}
      className="py-0 shadow-sm"
    >
      <Container fluid>
        <Navbar.Brand
          css={NavLinkStyle}
          href="#home"
        >
          {logoName} <VersionStyle>{process.env.NEXT_PUBLIC_VERSION}</VersionStyle>
        </Navbar.Brand>
        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          css={BurgerStyle}
        />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {menuItems.map(({ fields }) => {
              return (
                <Link
                  key={fields.label}
                  activeClass="active"
                  to={fields.link}
                  spy
                  smooth
                  duration={500}
                  className="nav-link"
                  css={NavLinkStyle}
                >
                  {fields.label}
                </Link>
              );
            })}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Menu;
